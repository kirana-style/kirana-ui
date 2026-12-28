# @workspace/docs-ui

The layout of the docs framework — the part that would be `fumadocs-ui`: React components styled
with Kirana, drawn with the registry's components and in its design, fed by `@kirana-docs/core`,
the docs engine from npm.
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
- Docs shell: one bar (logo, section tabs, search, actions), each tab marked with a small field of
  its own colourway; a sidebar of labelled groups, its current page marked with a
  small field; a breadcrumb (tab › section) with the section's mark and the copy-page menu above
  the page; a pager whose two links each carry a small field for the page they lead to; a table of
  contents whose current heading is marked with one.
- `page-context.ts`: the page being rendered, so the markdown title can show its `description` as
  the lede; a blog post provides none.
- `chrome.ts`: the bar's height (`DOCS_CHROME`; the sections are in the bar, so `TABS` is 0), for anything sticky or scrolled to
  under them.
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
- `WidthToggle`: beside "Copy page" from `xl` up, a button the size of that one, filled in the
  accent while the page fills the column. Full width sets `data-wide` on the frame and lifts the
  article's width cap.
- `preferences.ts`: the page width and the collapsed sidebar, kept in `localStorage`
  (`docs-ui:wide`, `docs-ui:sidebar-collapsed`) and read with `useSyncExternalStore`, so the server
  renders the default and open tabs stay in step.
- `DocsLayout`: the bar runs the full width with no rule under it, the page passing behind it
  blurred. Ctrl+B or the handle on the sidebar's edge folds it
  to a rail holding the button that opens it again. The logo, the first tab and the sidebar's labels share
  one left edge, and the sidebar's first label, the breadcrumb and "On this page" one top line.
- `DocsSearch` — `variant="field"` (the bar's, from `lg`) or `variant="icon"` (the bar's below `lg`, where
  the sidebar lives in the menu sheet and would otherwise open search on top of it). `hotkey` says which
  instance answers ⌘K; give it to one.
- `DocsSidebar search` — `true` leads with the search field, `"filter"` with a field that filters page
  titles across every tab (words in any order, matches marked, Enter opens the first; the menu sheet
  uses it), `false` with nothing.
- `DocsConfig.railFooter` / `sidebarFooter` — optional nodes under the table of contents and pinned
  under the sidebar's list (the Kirana site puts its sponsor slots there).
- `DocsConfig.pageIcon(href)` — an optional logo for a page. The sidebar shows it beside the page, and
  a link in a table cell shows it beside the link text.

Components take `sx`, never `className`; Base UI parts receive `{...props(a, sx)}`.
