/* Rubric — small progressive enhancements. The site works without this file;
   it adds: current-page marking in the tree, the "Sections" pane with
   scroll-spy, heading anchors, the theme toggle and the mobile drawer. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;

  /* ── Theme toggle: auto → light → dark → auto ───────────────────── */
  var KEY = "rubric-theme", order = ["auto", "light", "dark"];
  function getStored() { try { return localStorage.getItem(KEY) || "auto"; } catch (e) { return "auto"; } }
  function apply(mode) {
    if (mode === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", mode);
    var label = doc.querySelector("[data-theme-label]");
    if (label) label.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
  }
  var mode = getStored();
  apply(mode);
  var toggle = doc.querySelector("[data-theme-toggle]");
  if (toggle) toggle.addEventListener("click", function () {
    mode = order[(order.indexOf(mode) + 1) % order.length];
    try { if (mode === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, mode); } catch (e) {}
    apply(mode);
  });

  /* ── Folder tree: mark the current page, open its ancestors ──────── */
  function norm(p) { return decodeURI(p).replace(/index\.html$/, "").replace(/\/?$/, "/"); }
  var here = norm(location.pathname);
  var links = doc.querySelectorAll(".tree a[href]");
  for (var i = 0; i < links.length; i++) {
    if (norm(new URL(links[i].href, location.href).pathname) === here) {
      links[i].setAttribute("aria-current", "page");
      var el = links[i].parentElement;
      while (el && !el.classList.contains("tree")) {
        if (el.tagName === "DETAILS") el.open = true;
        el = el.parentElement;
      }
      break;
    }
  }

  /* ── Mobile drawer ──────────────────────────────────────────────── */
  var navBtn = doc.querySelector("[data-nav-toggle]");
  function setNav(open) {
    doc.body.classList.toggle("nav-open", open);
    if (navBtn) navBtn.setAttribute("aria-expanded", String(open));
  }
  if (navBtn) navBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    setNav(!doc.body.classList.contains("nav-open"));
  });
  doc.addEventListener("click", function (e) {
    if (doc.body.classList.contains("nav-open") && !e.target.closest(".sidebar")) setNav(false);
  });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });

  /* ── Search ──────────────────────────────────────────────────────── */
  (function search() {
    var box = doc.querySelector("[data-search]");
    if (!box || !window.fetch) return;
    var input = box.querySelector("input");
    var status = box.querySelector("[data-search-status]");
    var out = box.querySelector("[data-search-results]");
    var sidebar = doc.querySelector(".sidebar");
    var index = null, loading = null, hits = [], cursor = -1, timer;
    box.hidden = false;

    /* lower-case and strip accents, so "café" finds "cafe" and vice versa */
    function fold(s) {
      return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    }
    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
    }
    function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

    function load() {
      if (!loading) {
        loading = fetch(input.getAttribute("data-search-index"))
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
          .then(function (data) {
            var ta = doc.createElement("textarea");
            function decode(s) {           /* strip_html leaves entities such as &#8617; behind */
              if (!s || s.indexOf("&") < 0) return s || "";
              ta.innerHTML = s; return ta.value;
            }
            index = data.map(function (e) {
              e.g = e.g || [];
              e.d = decode(e.d);
              e.x = decode(e.x).replace(/\s*↩︎?/g, "");   /* drop footnote back-arrows */
              e.f = { t: fold(e.t), g: fold(e.g.join(" ")), c: fold(e.c), d: fold(e.d), x: fold(e.x) };
              return e;
            });
            return index;
          })
          .catch(function () { status.textContent = "Search is unavailable."; loading = null; });
      }
      return loading;
    }

    /* every term must match the start of a word somewhere; title > tags > category > description > text */
    function rank(terms) {
      var res = [];
      index.forEach(function (e) {
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var re = terms[i].re, s = 0;
          if (re.test(e.f.t)) s += 10;
          if (re.test(e.f.g)) s += 6;
          if (re.test(e.f.c)) s += 5;
          if (re.test(e.f.d)) s += 3;
          var n = (e.f.x.match(terms[i].reg) || []).length;
          if (n) s += 1 + Math.min(n, 8) * 0.25;
          if (!s) return;                       // a term with no match rules the page out
          score += s;
        }
        if (e.f.t.indexOf(terms.raw) === 0) score += 8;   // title starts with the whole query
        res.push({ e: e, score: score });
      });
      return res.sort(function (a, b) { return b.score - a.score || a.e.t.localeCompare(b.e.t); }).slice(0, 12);
    }

    /* mark matches in the original (unfolded) text; folding keeps length for Latin text */
    function highlight(text, terms) {
      var f = fold(text);
      if (f.length !== text.length) return esc(text);
      var spans = [];
      terms.forEach(function (t) {
        var m, re = new RegExp(t.reg.source, "g");
        while ((m = re.exec(f))) { var st = m.index + m[1].length; spans.push([st, st + t.q.length]); }
      });
      if (!spans.length) return esc(text);
      spans.sort(function (a, b) { return a[0] - b[0]; });
      var html = "", pos = 0;
      spans.forEach(function (s) {
        if (s[0] < pos) return;
        html += esc(text.slice(pos, s[0])) + "<mark>" + esc(text.slice(s[0], s[1])) + "</mark>";
        pos = s[1];
      });
      return html + esc(text.slice(pos));
    }

    function snippet(e, terms) {
      var src = e.x || e.d || "", f = fold(src), at = -1;
      for (var i = 0; i < terms.length && at < 0; i++) {
        var m = terms[i].re.exec(f);
        if (m) at = m.index + m[1].length;
      }
      if (at < 0) return e.d ? highlight(e.d, terms) : "";
      var start = Math.max(0, at - 60), end = Math.min(src.length, at + 120);
      if (start > 0) start = src.indexOf(" ", start) + 1 || start;
      var cut = src.slice(start, end);
      if (end < src.length) cut = cut.replace(/\s+\S*$/, "");
      return (start > 0 ? "… " : "") + highlight(cut, terms) + (end < src.length ? " …" : "");
    }

    function where(url) {
      var parts = decodeURI(url).split("/").filter(Boolean);
      parts.pop();
      return parts.map(function (p) { return p.replace(/-/g, " "); }).join(" / ");
    }

    function render(q) {
      out.innerHTML = ""; cursor = -1;
      var terms = fold(q).split(/\s+/).filter(Boolean).map(function (t) {
        return { q: t, re: new RegExp("(^|[^a-z0-9])" + reEsc(t)), reg: new RegExp("(^|[^a-z0-9])" + reEsc(t), "g") };
      });
      terms.raw = fold(q).trim();
      if (!terms.length) { close(); return; }
      sidebar.classList.add("is-searching");
      input.setAttribute("aria-expanded", "true");
      hits = rank(terms);
      status.textContent = hits.length ? hits.length + (hits.length === 1 ? " result" : " results") + (hits.length === 12 ? " (best 12)" : "") : "Nothing found.";
      hits.forEach(function (h, i) {
        var e = h.e, li = doc.createElement("li");
        li.className = "search__hit"; li.id = "search-hit-" + i; li.setAttribute("role", "option");
        var path = where(e.u);
        li.innerHTML =
          '<a href="' + esc(e.u) + '" tabindex="-1">' +
            '<span class="search__title">' + highlight(e.t, terms) + "</span>" +
            (path || e.c ? '<span class="search__where">' + esc(path) + (path && e.c ? " · " : "") + (e.c ? '<span class="search__cat">' + esc(e.c) + "</span>" : "") + "</span>" : "") +
            '<span class="search__snip">' + snippet(e, terms) + "</span>" +
          "</a>";
        out.appendChild(li);
      });
    }

    function close() {
      out.innerHTML = ""; status.textContent = ""; hits = []; cursor = -1;
      sidebar.classList.remove("is-searching");
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }

    function move(d) {
      if (!hits.length) return;
      var items = out.children;
      if (cursor >= 0) items[cursor].classList.remove("is-active");
      cursor = (cursor + d + hits.length) % hits.length;
      items[cursor].classList.add("is-active");
      items[cursor].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", items[cursor].id);
    }

    input.addEventListener("focus", load);
    input.addEventListener("input", function () {
      clearTimeout(timer);
      var q = input.value;
      timer = setTimeout(function () {
        if (!q.trim()) { close(); return; }
        if (index) render(q);
        else { status.textContent = "Loading…"; load().then(function () { if (index && input.value === q) render(q); }); }
      }, 90);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter" && hits.length) { e.preventDefault(); location.href = hits[Math.max(cursor, 0)].e.u; }
      else if (e.key === "Escape") {
        if (input.value) { e.stopPropagation(); input.value = ""; close(); } else input.blur();
      }
    });

    /* "/" focuses the search from anywhere (opening the drawer on small screens) */
    doc.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault();
      if (navBtn && getComputedStyle(navBtn).display !== "none") setNav(true);
      input.focus(); input.select();
    });
  })();

  /* ── Sections pane + heading anchors ─────────────────────────────── */
  var prose = doc.querySelector("[data-prose]");
  var pane = doc.querySelector("[data-toc]");
  var list = doc.querySelector("[data-toc-list]");
  if (!prose || !pane || !list || doc.body.hasAttribute("data-no-toc")) return;

  var heads = [].slice.call(prose.querySelectorAll("h2[id], h3[id]"))
    .filter(function (h) { return !h.closest(".folder-listing"); });

  heads.forEach(function (h) {
    var a = doc.createElement("a");
    a.className = "anchor"; a.href = "#" + h.id; a.textContent = "§";
    a.setAttribute("aria-label", "Link to this section");
    h.appendChild(a);
  });

  if (heads.length < 2) return;            // nothing worth a pane

  var map = {};
  heads.forEach(function (h) {
    var li = doc.createElement("li");
    li.className = "toc-" + h.tagName.toLowerCase();
    var a = doc.createElement("a");
    a.href = "#" + h.id;
    var clone = h.cloneNode(true), anc = clone.querySelector(".anchor");
    if (anc) anc.remove();
    a.textContent = clone.textContent.trim();
    li.appendChild(a); list.appendChild(li);
    map[h.id] = a;
  });
  pane.hidden = false;

  /* below 75rem the pane sits above the text: make it collapsible */
  var label = pane.querySelector(".pane-label");
  var narrow = window.matchMedia("(max-width: 75rem)");
  function setCollapsible() {
    pane.classList.toggle("is-collapsible", narrow.matches);
    if (!label) return;
    if (narrow.matches) { label.setAttribute("role", "button"); label.setAttribute("tabindex", "0"); }
    else { label.removeAttribute("role"); label.removeAttribute("tabindex"); }
    label.setAttribute("aria-expanded", String(!narrow.matches || pane.classList.contains("is-open")));
  }
  function flip() {
    if (!narrow.matches) return;
    pane.classList.toggle("is-open");
    label.setAttribute("aria-expanded", String(pane.classList.contains("is-open")));
  }
  if (label) {
    label.addEventListener("click", flip);
    label.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
  }
  if (narrow.addEventListener) narrow.addEventListener("change", setCollapsible);
  setCollapsible();

  /* scroll-spy: the active section is the last heading above the top third */
  var active = null;
  function spy() {
    var line = window.innerHeight * 0.3, current = heads[0];
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].getBoundingClientRect().top <= line) current = heads[i]; else break;
    }
    if ((window.innerHeight + window.scrollY) >= doc.body.scrollHeight - 2) current = heads[heads.length - 1];
    var a = map[current.id];
    if (a !== active) {
      if (active) active.classList.remove("is-active");
      a.classList.add("is-active"); active = a;
      /* keep the active entry visible inside a scrolling pane */
      if (pane.scrollHeight > pane.clientHeight) {
        var r = a.getBoundingClientRect(), pr = pane.getBoundingClientRect();
        if (r.top < pr.top || r.bottom > pr.bottom) a.scrollIntoView({ block: "nearest" });
      }
    }
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; spy(); }); }
  }, { passive: true });
  window.addEventListener("resize", spy);
  spy();
})();
