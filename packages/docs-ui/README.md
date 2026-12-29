# @workspace/docs-ui

What a docs page is written with: the Markdown components, the accents, the fields and the brand
marks, styled with Kirana and drawn with the registry's components in its design. The frame round
a page (the bar, the sidebar, the table of contents, the search) is not here: it is installed from
the [Kirana Docs](https://docs.kirana-style.workers.dev) registry, in `apps/site/src/components/docs`.
A copy of the Kirana site's; `CHANGES.md` lists every change made here.

What it holds:

- `accent.ts` — the accent system: an `accent.base` variable token a wrapper assigns
  (`sx={accents.forest}`) and `tint(percent)` for shades mixed at the point of use. shadcn/ui's
  docs have no hues, so every accent here is the design's foreground; the names are the Kirana
  copy's.
- `kit/bloom.ts` — the fields: several colours run into each other, drawn in CSS with film grain,
  nine colourways (`field.base` with `field.azure` …, `wayOf(name)` for the one a word stands for),
  the same by day and by night; `pane` and `RIM`, a white pane with six pixels of glass round it,
  which stands only on a field. `kit/copy-mark.tsx` is the one mark every copy control shows (the
  glyph turning into a tick); `kit/switch.tsx` is every choice between a few views (a quiet track,
  the chosen position a plate of the page's white).
- `page-context.ts`: the page being rendered, so the markdown title can show its `description` as
  the lede; a blog post provides none.
- `chrome.ts`: the bar's height (`DOCS_CHROME`), for a heading a link scrolls to.
- Markdown: code blocks and install tabs on quiet tiles; callouts as a card of the page's white
  with a rim of a field all round, a colourway per kind (note azure, tip lagoon, important orchid,
  warning citrus, caution garnet), never one side; a numbered
  heading (`## 2. Add the plugin`) drawn as a step with its number in a marker. `MarkdownLink` and
  `MarkdownParagraph` let an embed write a sentence the way the page's prose does.
- `brand-icon.tsx` — `BrandIcon` draws a [simple-icons](https://simpleicons.org) logo (CC0) in its
  own colour, or in the text colour when that colour would vanish in one scheme. The install tabs use
  it for npm, pnpm, yarn and bun.
- `ThemeMenu`: the bar's theme control: an icon button showing the sun or the moon the page is in
  (it follows `schemeMarker`, so "system" shows the OS's), opening Light, Dark and System. `D` steps
  the mode.
- `ThemeToggle`: the site footer's theme control, one pill stepping through System, Light and Dark,
  with the mode's name and the `D` key in a round chip at its end. `useThemeHotkey` is the key on its
  own; one per page.
- `DocsConfig.pageIcon(href)`: an optional logo for a page, shown beside a link to it in a table cell.

Components take `sx`, never `className`; Base UI parts receive `{...props(a, sx)}`.
