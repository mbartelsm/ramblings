---
title: A Typographic Specimen
description: Every element the template styles, on one page — headings, lists, quotations, code, tables, notes and footnotes.
category: Style
tags: [typography, reference]
date: 2026-11-28
---

The opening paragraph of every page begins with a rubricated initial, as the scribes did before the printers took over and the printers kept doing long after. Turn it off site-wide in `_config.yml`, or for one page with `dropcap: false` in its front matter. Body text is set in EB Garamond, a revival of the types Claude Garamont cut in the sixteenth century and Monotype revived in the 1920s; labels and small furniture use Jost, which takes after Paul Renner's Futura of 1927.

## Headings and sections

Second-level headings are numbered with roman numerals and listed in the Sections pane on the right, which follows you down the page. Third-level headings sit indented beneath them. Hover over a heading to reveal its § anchor.

### A third-level heading

Set in italic, unnumbered, for subdivisions that don't need to be cited.

#### A fourth-level heading

Small spaced capitals, for the rare occasion that calls for them.

## Inline elements

Text can be **bold**, *italic*, or a [link to another page](../../engineering/geometry/polygon-offsetting/), whose underline is drawn in a thin red. Code like `site.pages` is set in the system monospace. Numbers in running text use old-style figures — 1927, 3.14, 42 — while tables switch to lining figures.

## Lists

- Unordered items carry a red marker,
- which keeps long lists legible
  - and nests naturally.

1. Ordered lists number in red too.
2. Items can run to several lines, and the text wraps under itself rather than under the number.

## Quotation

> Printing should be invisible. The reader should be aware of the words, not of the letters that carry them.

## Code

```ruby
site.pages.select { |p| p.url.start_with?("/engineering/") }
          .sort_by { |p| p.data["title"] }
```

## Tables

| Typeface    | Designer        | Year |
|-------------|-----------------|-----:|
| Johnston    | Edward Johnston | 1916 |
| Futura      | Paul Renner     | 1927 |
| Gill Sans   | Eric Gill       | 1928 |
| Times New Roman | Stanley Morison | 1932 |

## Notes and rules

A paragraph followed by `{: .note}` becomes a note set off with a red rule.
{: .note}

A horizontal rule becomes an asterism:

---

## Footnotes

Footnotes are written the kramdown way[^gfm] and collect at the foot of the page.

[^gfm]: That is, `[^name]` in the text and `[^name]: …` anywhere below.
