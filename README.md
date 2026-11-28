# Rubric

A minimal Jekyll template for GitHub Pages in the manner of early-20th-century book typography: Garamond text, Futura-like labels, red rubrics on white, and a warm dark mode.

- **Folder tree** in the left pane, generated from your directories
- **Sections pane** on the right listing the open page's headings, which highlights the current section as you scroll
- **Categories and tags**, each with an index page
- Breadcrumbs, folder listing pages, roman-numbered sections, a red drop cap, footnotes, tables, code
- **Search**: a field above the tree; press <kbd>/</kbd> anywhere to jump to it
- Light / dark / auto theme toggle
- Self-hosted fonts, so no requests go to Google Fonts (relevant for GDPR)
- **No custom plugins.** It builds with GitHub Pages' standard "Deploy from a branch" setting.

## Set-up

1. Create a repository and put these files at its root.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then pick `main` and `/ (root)`.
3. If the site lives at `username.github.io/repo-name`, set `baseurl: "/repo-name"` in `_config.yml`. For a `username.github.io` repository, leave it empty.
4. Edit online: press <kbd>.</kbd> on the repository page to open it in github.dev. GitHub rebuilds the site after every commit.

Local preview (optional): `bundle install`, then `bundle exec jekyll serve`.

## Writing pages

A **page** is any Markdown file:

```markdown
---
title: Polygon Offsetting
description: One line shown under the title and in listings.
category: Geometry          # one category (optional)
tags: [algorithms, cad]     # any number of tags (optional)
date: 2026-11-02            # optional
---

Text…

## A section             ← appears in the Sections pane, numbered I., II., …
### A subsection         ← appears indented
```

A **folder** is a directory containing an `index.md` with `layout: folder`:

```markdown
---
title: Geometry
description: Polygons, offsets and bent bars.
layout: folder
---
Optional introduction. A listing of the folder's contents follows automatically.
```

A directory without an `index.md` doesn't appear in the tree, and neither do its pages.

### Per-page switches

| Front matter      | Effect                                              |
|-------------------|-----------------------------------------------------|
| `nav: false`      | Leave the page out of the tree and folder listings  |
| `numbered: false` | No roman numerals on this page's sections           |
| `dropcap: false`  | No red initial                                      |
| `search: false`   | Leave the page out of the search index              |

To set a note block off with a red rule, write `{: .note}` on the line directly after the paragraph.

## Ordering

Within each folder, subfolders come first and pages second, each sorted by title. To force an order, you can prefix titles (e.g. "1. Introduction"). Arbitrary ordering would need a custom plugin, which plain GitHub Pages doesn't run.

## Customising

- **Colours:** the variables at the top of `assets/css/rubric.css` (`--red`, `--paper`, `--ink`, …), with one set for light and one for dark.
- **Site options:** the `rubric:` block in `_config.yml` (tree root folder, numbering, drop cap, footer text).
- **Fonts:** `assets/css/fonts.css`. EB Garamond and Jost are both under the SIL Open Font License (see `assets/fonts/`).

## How it works

- The tree is built in Liquid from page URLs (this needs `permalink: pretty`). `jekyll-include-cache`, which is on GitHub Pages' allow-list, renders it once per build instead of once per page. Even so, build time grows with the square of the page count, so it's comfortable up to a few hundred pages.
- `assets/js/rubric.js` builds the Sections pane, highlights the current page in the tree, and runs the theme toggle and the mobile drawer. Without JavaScript, everything is still readable and navigable.
- **Search:** `search.json` is generated at build time with every page's title, category, tags, description and plain text. The browser downloads it on the first search and matches against it, so no server or service is involved. Every search word must match the start of a word on the page. Title matches rank highest, then tags, category, description and text. Accents are ignored, so "cafe" finds "café". Keys: <kbd>↑</kbd>/<kbd>↓</kbd> to move, <kbd>Enter</kbd> to open, <kbd>Esc</kbd> to clear. The index holds all your text, so it grows with the site (roughly the size of all pages' text combined, and much smaller gzipped). Past several hundred long pages, Pagefind (which needs a GitHub Actions build) scales better.
- Categories and tags are gathered from page front matter. Jekyll's `_posts` aren't used.
