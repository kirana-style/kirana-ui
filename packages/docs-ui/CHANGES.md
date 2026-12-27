# Changes from the Kirana repository's copy

`docs-core` and `docs-ui` are the Kirana site's docs framework, copied from
[kirana-style/kirana](https://github.com/kirana-style/kirana) (`packages/docs-core`,
`packages/docs-ui`) at commit `412565b` (Kirana 0.3.4). They are to be published from there as
`@kirana-style/docs-core` and `@kirana-style/docs-ui`, and these copies deleted. Until then, every
change made here is listed below, so the two can be compared and merged. Code is otherwise kept as
it was, names included.

## docs-core

- `variants.ts` (new), `generate.ts`, `pages.ts`, `types.ts`: a page published once per variant
  (a component per framework and base). A source listing `variants` in its frontmatter becomes a
  page per variant at `<folder>/<variant>/<name>`, narrowed by `::only` blocks, tabs headed by
  variant labels and embeds' `combinations`, with an optional override per variant
  (`<name>/<variant>.md`); `PageMeta.variant` carries the variant, the URL the variants share and
  the siblings. The nav, search, the pager (`ORDER`, `neighbours`) and `llms.txt` list a variant
  source once, at its shared URL; `defaultVariant()` finds where that URL leads; each variant has
  its twin, whose header names it and links the others, and the shared URL has the default
  variant's twin, so a link to it in another twin reads a page. `DocsConfig.variants` and
  `checkVariants` (the app's check against its source of truth). A candidate for the Kirana copy.
- `generate.ts`, the manifest (`content.gen.ts`): `PAGES` is written packed and unpacked where the
  module loads. A variant source is one entry (what its pages share, then each page's variant,
  URL and what only it has), and a group's pages read one `siblings` array. Written out, each
  variant page repeated its source and listed every sibling: 4.7 MB of source for 1,620 pages,
  in the chunk every page loads. `PAGES` itself is unchanged. What the pages share is typed as
  partial: a field one variant's override changes is in each page's entry, so the generated
  module type-checks. A candidate for the Kirana copy once it has variants.
- `generate.ts`, `types.ts`: the manifest every page loads holds only what the app reads.
  `PageMeta` has no `file` (no page reads it) and no `keywords`, which go into the page's own
  search record instead, so search finds a page by them (they reached nothing before); `NavItem`
  has no `description` or `keywords`, its page's description being in `PAGES`. 14 KB gzip off
  every page of this site.
- `pages.ts`: `createDocuments()` (new) loads a page's document; `createPages()` no longer takes
  `documents` and `prefix`. The app calls the first from a module its docs route's loader imports
  when it runs, so the glob's map (an entry per page, 18 KB gzip for this site's 1,629) is out of
  every page's first chunk. A candidate for the Kirana copy.
- `generate.ts`: `links.gen.ts` (new), each variant source's variant ids by the URL they share,
  the default first; a variant's page is `variantHref(url, id)`. A link to a shared URL on a
  page outside the docs reads this (0.9 KB gzip) instead of the manifest (19 KB gzip), which the
  app now loads on docs pages and when search opens. A candidate for the Kirana copy once it has
  variants.
- `package.json`: no `test` script or coverage dependencies. The workspace's `vp run test` runs
  `test/`; `vitest.config.ts` (the coverage floor) is not copied.
- `tsconfig.json`: no `vitest.config.ts` in `include`.
- `generate.ts`, the markdown twins and `llms-full.txt`: `withoutTitle` (the page's own `# Title`
  is dropped, as the twin's header writes it), `plainBlocks` (a block's `::start:` and `::end:`
  markers are dropped) and `plainLinks` (links made absolute, a docs page's pointing at its twin,
  `/docs` at `/docs/index.md`). Candidates for the Kirana copy: its twins had the same three.
- `generate.ts`, the search text: inline code reads as its source (it was empty, so "With
  `kirana-style ui`, …" read "With , …"), and inline runs join without the space blocks get.
- `search.ts`: on a title match, the page's own record (before its first heading) ranks before its
  sections.
- `package-managers.ts`, `generate.ts`: two more kinds of command, `create="vite-plus …"` (how
  each package manager scaffolds with a `create-` package: `npm create vite-plus@latest -- …`,
  `deno run -A npm:create-vite-plus …`) and `install` (the project's packages, `pnpm install`);
  and a sixth manager, `vp`, Vite+'s runner (`vp install`, `vpx` for a package to run), which the
  install tabs and the twin list with the others. Candidates for the Kirana copy.

## docs-ui

### What the frame is drawn with

- `tokens.ts` (new): the registry's design-system tokens (`registry/core/tokens.ts`,
  `registry/core/scales.ts`) under the names the Kirana copy imports from `@workspace/ui`
  (`spacing`, `fontFamily`, `pointer`, the `textSize`/`textLeading`/`textTracking` roles). Every
  module imports its tokens from it, in place of `@workspace/ui/tokens/*` and
  `@workspace/ui/theme/semantic`, so the frame follows the design the reader chooses. The type roles
  are Tailwind's sizes, untracked, not the Kirana site's fluid roles.
- Components from the registry (`registry/bases/react-base/ui`): Button, Tabs, DropdownMenu,
  Separator, Sheet, Collapsible, Kbd (`search.tsx`, `theme-toggle.tsx`), Table
  (`markdown/index.tsx`), Alert (`markdown/callout.tsx`) and Command (`search-dialog.tsx`). `Sx`
  from `registry/lib/sx`.
- The mechanism, not the look, from `@workspace/shell` (the Kirana copy's `@workspace/ui`): the
  `Icon` primitive (reading the registry's `ctx.iconSize`), `touchTarget`, the theme provider and
  modes.
- `scheme.ts`: re-exports `@workspace/shell`'s `schemeMarker`, which the site anchors on `<html>`,
  instead of declaring a relation of the same name.
- `README.md`: the first paragraph says what this copy is drawn with; the rest still describes
  the Kirana copy's look (its hues, its fonts).
- `package.json`, `tsconfig.json`: `@workspace/registry`, `@workspace/shell` (for
  `@workspace/ui`) and `@kirana-style/preset-scales`; `@kirana-style/core` from the catalog.

### The Kirana brand, taken out

kirana-ui's look follows shadcn/ui, not kirana.style's brand:

- `accent.ts`: every accent name (`forest`, `lake` …) is the design's foreground; the scene hues and
  the brand's gold (`SUN`) are gone. The names and `tint()` are kept, so the API is the same.
- `markdown/code-block.tsx`: "Do" in Tailwind's green, not the brand's forest.
- `markdown/index.tsx`: the title and section headings in shadcn/ui's docs weights (`h1`
  `text-3xl font-semibold tracking-tight xl:text-4xl`, `h2` `text-xl font-medium tracking-tight`),
  where the Kirana copy sets its serif heading face in the normal weight.

### The Bloom frame

The sites' design, Bloom (a plain page, colour only inside fields), as the design system has it;
the Kirana copy takes the same. The design's tokens still decide the components and the reading
column, so the customizer changes them as before:

- `kit/bloom.ts` (new): the fields (`field.base`, nine colourways from `field.ember` to
  `field.night`, `wayOf(name)` to pick one by a name), the pane and its rim of glass (`pane`,
  `PANE`, `RIM`, `TILE_RIM`), the page's tones and a hue per colourway. Its imports are this copy's
  (`./tokens.ts`, the registry's `radiusBase`). `corner(rem)` is a corner as the default design draws
  it, scaled with the radius the reader chose, and `pill` a fully round one; both are square at a
  radius of none. Every corner of this frame is one of the two, where the Kirana copy, whose radius
  never changes, writes lengths.
- `kit/copy-mark.tsx` (new): one copy glyph for every copy control, which turns to a tick
  (`CopyMark`, `useCopied`); the code block's, the copy-page menu's and the site's use it.
- `kit/switch.tsx` (new): `SwitchList` and `SwitchTab`, the pill switch every choice of tabs in a
  page is drawn as (install tabs, frameworks, runtimes, component code, tabs blocks, the
  components matrix), in place of the Tabs' own list and triggers.
- `chrome.ts`, `docs-layout.tsx`: the sections are tabs in the bar itself, 4rem tall, with no tab
  row under it (`TABS` is `0rem`); each section a small field of its colourway.
- `provider.tsx`: `wayOfTab` (a colourway a section, neighbours never sharing one) and
  `SectionWay`; the breadcrumb, the sidebar's labels and current page and the contents' current
  heading carry the section's field (`docs-page.tsx`, `sidebar.tsx`, `toc.tsx`).
- `markdown/callout.tsx`: a white card in a rim of its kind's colourway (note azure, tip lagoon,
  important orchid, warning citrus, caution garnet), its title at the body's size.
- `docs-page.tsx`: the pager's two links each a card with a small field for the page it leads to.
- `markdown/code-block.tsx`, `install-tabs.tsx`, `installation.tsx`, `components-matrix.tsx`,
  `search.tsx`, `search-dialog.tsx`, `copy-page.tsx`: code on a quiet tile, the pane's rim of glass
  round the command palette, the matrix a framework at a time.
- `accent.ts` keeps every accent the design's foreground: the Kirana copy makes them the brand's
  blue, which here would stand against the design the reader chose.

### Added for kirana-ui

Candidates for the Kirana copy, which would serve any registry's docs:

- `markdown/installation.tsx` (new), registered as `installation`: `<!-- ::installation
  name="…" combinations="…" -->`, a component's Installation section as shadcn/ui's pages have
  it, Command and Manual. Manual's steps read the registry's documents: the project set up with
  `init`, the components the item uses, the packages its framework and base need, and every file
  it installs, its shared modules' included. `markdown/component-code.tsx` exports
  `RegistryItem` for it. `name` may list several items (`name="trace code-block"`), as an AI
  Elements pattern built from components does: the command adds them all, and Manual copies the
  first and lists the others among the components to add.
- `markdown/shared-code.ts` (new): `withShared()`, read by `demo-code.tsx` and `demo-source.tsx`
  over a fetched `/r/demos/<item>.json` or `.parts.json`: an entry `{ "same": "<framework/base>" }`
  is the code of the combination it names, which the builder writes where two bases' code is the
  same (Vue's Ark UI and Reka UI).
- `markdown/install-tabs.tsx`: the `create` attribute, with `packages`, `dev`, `run` and `exec`.
- `base-logos.tsx` (new): the bases' official marks, Base UI's and React Aria's inline as upstream's
  `registry/bases.ts` has them, and Bits UI's site icon (a disc) inline too (moved out of `markdown/frameworks.tsx`), Ark UI's and ng-primitives'
  as images from `brands/` (`ark-ui.svg` and `reka-ui.svg`, their sites' icons;
  `ng-primitives.svg`, their documentation's favicon); `/create`'s Get Code draws them too.
- `markdown/section-cards.tsx` (new), registered as `section-cards`: `<!-- ::section-cards
  section="…" -->`, a section's pages but its index as cards, each its title and description, as
  shadcn/ui's AI Elements page lists its patterns (`LinkedCard`). It reads the navigation.
- `markdown/code-block.tsx`: `collapsible` (new, optional): a file longer than sixteen lines is
  folded until expanded, from its header or the fade at its foot, as shadcn/ui's component source.
- `markdown/preview.tsx` (new), registered as `preview` in `createMarkdownComponents`:
  `<!-- ::preview item="…" height="…" -->`, an item's live preview in an iframe, from
  `DocsConfig.previewSrc` (new, optional). The frame is created once the page has hydrated, so it
  loads once, at its final address; the colour mode is not in the address (the framed page reads
  the site's mode and follows the theme provider's channel).

- `search.tsx` and `search-dialog.tsx` (new): the dialog, with cmdk, is its own module, loaded on
  the first open and fetched ahead when the pointer or the focus reaches a trigger, so a page no
  longer loads it up front (about 20 KB gzip of every docs page). The first hit is selected as the
  results arrive, so Enter opens it; cmdk selected nothing when the items came from our own filter,
  and Enter did nothing until an arrow key moved. The empty states' copy is this site's.

- `docs-layout.tsx`: `links` (new, optional), links after the last tab drawn as tabs and never
  active (the site's New, to its editor). The collapsed sidebar is a rail holding the button that
  opens it again, not the Kirana copy's column of the tabs' icons, which repeated the tabs in the bar.

- `markdown/frameworks.tsx` (new), registered as `frameworks`: under a variant page's title, a
  switch of the page's framework's bases the page has (siblings of the same framework only,
  labelled by their base), none where it has one; at the row's end, the chosen base's logo where it
  has an official one (`hasBaseLogo`; ui-sdk has none). Choosing a framework is the app's
  (Kirana UI: a picker at the top of the Components and AI Elements sidebars, through
  `sidebarHeader`, and a Frameworks menu in the header of its other pages), so the row does not
  name the framework; this row once listed every sibling as tabs.
- `provider.tsx` and `sidebar.tsx`: `sidebarHeader(tab)`, content above the sidebar's list for the
  active tab, outside its scroll (Kirana UI's framework picker). `combination.ts`: a
  variant page's combination wins over the saved choice. `docs-layout.tsx`: the section of a
  `current` that is a variant source's shared URL is its variants'.
- `framework-logos.ts` (new): the frameworks' marks (React, Vue, Svelte, Solid, Angular), from
  `brands/`, which the row and the app draw.
- `provider.tsx`: `DocsCombination` takes an optional `framework` (`{ id, label }`) and `base` (the
  base's own name), which the base switch labels with.
- `theme-toggle.tsx`: `keycap` (new, optional, `hotkey` by default) shows the `D` chip on a toggle
  that does not listen for the key itself, as the site's footer, whose header listens for it.
- `markdown/preview.tsx`: `CombinationPicker` takes `sx`, for a page that sets it in a row of its
  own (the charts pages' types).
- `combination.ts` (new): the framework and base a component page shows, one choice for the whole
  site, kept in localStorage (`docs-ui:combination`), from `DocsConfig.combinations` (new).
- `combination.ts`: `useSavedCombination()`, the saved choice without the provider, for the site's
  home showcase, whose framework switch shares it.
- `combination.ts`: the choice is also the `docs-ui-combination` cookie (`COMBINATION_COOKIE`), and
  `savedCombination()` reads it once, so a route can send a shared URL to the reader's page;
  `rememberCombination()` writes a choice saved before the cookie existed to it.
- `markdown/preview.tsx`: `combinations="react/base,react/aria"` puts a picker over the preview and
  passes the choice to `previewSrc(item, combination)`.
- `markdown/component-code.tsx` (new), registered as `component-code`: the files installing an item
  writes, fetched from its registry document (`DocsConfig.registryItem`, new) for the chosen
  combination and style (`DocsConfig.codeStyle`, new), at the default aliases, highlighted in the
  browser with docs-core's highlighter, loaded on demand.
- `markdown/tabs.tsx`: a tab group whose headings are all combinations' labels follows the shared
  choice instead of `?tab=` (framework and base tabs on code blocks).
- `markdown/demo-code.tsx` (new), drawn by `markdown/preview.tsx` under every preview, in one
  bordered box with it, as shadcn/ui's component preview: the demo's code, fetched from
  `DocsConfig.demoCode` (new) for the reader's combination and icon library
  (`DocsConfig.iconLibrary`, new), folded to three lines under a View Code button, highlighted in the
  browser with docs-core's highlighter.
- `markdown/preview.tsx`: `direction="rtl"` (new) draws a right-to-left demo as shadcn/ui's
  component preview does: a bar over it with the language it is read in (Arabic first, Hebrew,
  English) and a note that the translations are made with AI. The frame opens at `?lang=ar` and
  takes the next language by message (`LANGUAGE_MESSAGE` from `@workspace/registry/core/preview`),
  so it is not reloaded. The selector is the registry's `LanguageSelector`, on Base UI.
- `markdown/demo-code.tsx`: `rtl` (new) puts upstream's note over a right-to-left demo's code: it
  sets `dir` and its language itself because the site reads left to right, and links the guide,
  `DocsConfig.rtlGuide` (new, optional).
- `docs-page.tsx`: `headings` (new, required) is the table of contents, from the page's own document
  (`pageHeadings` in docs-core's `pages.ts`). The manifest's page entries no longer carry their
  headings: every page of the site loaded every docs page's sections in its first chunk, which grew
  with each page.
- `docs-page.tsx`: shadcn/ui's neighbours. The previous and next pages' arrows sit beside "Copy page"
  (secondary icon buttons), and the pager under the article is two secondary buttons, each the
  page's title with an arrow, where it was two cards with "Previous" and "Next" over the titles.
- `markdown/demo-code.tsx`: an expanded demo's code folds again (a button beside the copy button),
  which shadcn/ui's cannot.
- `markdown/frameworks.tsx`: the chosen base's logo at the end of the variant tabs, as shadcn/ui's
  base switcher shows it (its marks for Base UI and React Aria).
- `markdown/preview.tsx`: a corner button opens the framed page alone in a new tab;
  `surface="true"` (new) gives the page shadcn/ui's `bg-surface` (`?surface=true`, read by the
  registry's preview pages); every frame is told the page's width (`?pagewidth=`), which the preview
  answers width media queries from, so a demo's script reads what an inline one would.
- `markdown/index.tsx`: headings link to themselves with shadcn/ui's `#` on hover (`HeadingAnchor`);
  `<!-- ::start:steps -->` … `<!-- ::end:steps -->` (new) is shadcn/ui's `<Steps>`, each h3 in it a
  numbered step on a line.
- `markdown/preview.tsx`: `code="false"` (new) draws the preview without its code, as shadcn/ui's
  `hideCode`.
- `markdown/preview.tsx`: `block="true"` (new) shows a block as shadcn/ui's `type="block"` preview
  does: the page in a 1600px frame clipped by a `4 / 2.5` box (at its start for a right-to-left
  demo), without the code; `caption` (new) puts a line under the box.
- `markdown/figure.tsx` (new), registered as `figure`: `<!-- ::figure light="…" dark="…" alt="…"
  caption="…" -->`, an illustration in the site's colour scheme with its caption.
- `markdown/preview.tsx`: `wide="true"` (new) makes the frame as wide as the page, centred in the
  box and clipped by it, so a demo's CSS breakpoints read the page's width as shadcn/ui's inline
  demos do (an item that is `hidden md:flex`).
- `markdown/demo-source.tsx` (new), registered as `demo-source`: `<!-- ::demo-source item="…"
  title="…" combinations="…" -->`, a demo's whole code as a titled, foldable code block, as
  shadcn/ui's `ComponentSource` shows a file (its Forms guides end on the finished form). With
  `parts="true"`, the demo's own parts instead (`<item>.parts.json` beside its code), one titled
  block per file, so a page shows a framework's row components from the registry, not a copy.
- `markdown/callout.tsx`: shadcn/ui's callout. A quiet aside in the site's surface colour, its
  border the same, small text, the kind's icon in the text's colour; every kind looks alike, where
  each had a tinted surface and hairline of its own, and a line naming no title shows none (the
  parser's default, the kind's name, was a heading on every note).
- docs-core's `highlight.ts` registers TanStack Highlight's `html`, `vue` and `svelte` grammars,
  and `markdown/component-code.tsx` maps `.vue`, `.svelte` and `.html` files to them, so the
  other frameworks' code is highlighted like React's (a `.vue` demo was plain text).
- `CombinationPicker` (`markdown/preview.tsx`) is the registry's Select, where Kirana's is a row
  of tabs: a component page, a block and the charts offer six frameworks and bases, more than a
  toolbar has room for. Its menu groups each framework's bases (React: Base UI, React Aria; Vue:
  Ark UI …), and its trigger names both (`React · Base UI`).
- `brand-icon.tsx`'s `PACKAGE_MANAGER_ICONS` is keyed by docs-core's `PackageManager`, and has
  Vite+ (`vp`, with Vite's mark): the install tabs offered `vp` with no logo, and every page with
  an install block threw when it hydrated ("Cannot read properties of undefined (reading
  'route')").
- `markdown/install-tabs.tsx`: the package managers are pills, as the home page's framework switch
  (a track with a hairline, the chosen one a muted pill), rounded as the code panel beneath them
  rather than round, where Kirana's are line tabs;
  below `sm` each pill is its logo alone, named by `aria-label` and `title`.
- `provider.tsx`: `DocsConfig.tabGroups` (new, optional), tab sets apart from `tabs`, each a
  `DocsTabGroup` with a `badge`; `useDocsChrome(section)` gives a page's tabs and badge, its
  group's when one of the group's tabs owns the section, `tabs` and "Docs" otherwise.
  `docs-layout.tsx` (the badge, the tab row, the sheet's section switch), `sidebar.tsx` and
  `docs-page.tsx` (the breadcrumb) read it where they read `tabs`: a second product documented
  under the same URLs has a chrome of its own, the layout the same.
- **`::anatomy` and `::props`** (`markdown/anatomy.tsx`, `markdown/props-table.tsx`), for the
  primitives' component pages: a component's parts as an outline, a row each, indented under the
  part that holds it, with the parts the picture leaves out listed under it; and its props one to a row, the
  type and default beside the name and the description below, so a long type is never a column
  that squeezes the text.
- **`::style-conditions`** (`markdown/style-conditions.tsx`), for a component's "Overriding
  styles": a paragraph on what a plain value in `sx` keeps, linking the page `guide` names (by its
  title), then a table per part, each row the properties its own style sets under the same
  conditions and those conditions in words, each with the key it is written as where that is
  short and the recipe options that set it, so an override can be written under the same one or
  the part's entries dropped with `"*": null`. A condition set in some styles alone shows on the
  page of a style that sets it (`DocsConfig.codeStyle`), and the caption names the style. A part
  that takes on another component's style (composing it, or drawing that component with its
  caller's `sx`) links that component's section. The paragraph is the component's, not the
  page's text, so search does not find it on every component's page. Its words, and the rows a
  style shows, are `markdown/style-conditions-text.ts`'s, which the site's markdown twin writes
  too. The site writes the directive and its data in its content task.
- **`::start:primitive-demo`** (`markdown/primitive-demo.tsx`): one card for a primitive's
  example. The component drawn live in a frame; a bar with the framework whose code is read, the
  styling (CSS Modules, Kirana, Tailwind, Raw) and links to the demo's own page and its source;
  then that choice's files as tabs over the one that is read, with its copy button, and the code
  can be put away. The block's content is the code, one fenced block a file, its title saying
  whose it is (`React · CSS Modules · demo.tsx`); `CodeSource` in `code-block.tsx` draws a
  file's highlighted source without the code block's own card. The frame is transparent over a
  field in the component's colourway (`wayOf` its name), and the demo stands on a pane in it.
- **`::anatomy` has two views** when it is given a `demo`: the picture (the live component,
  opened, with a named line to each part, in a frame over the same field) and the structure
  (the outline on one quiet tile, guide lines from a part down to the parts inside it, the names
  in JetBrains Mono, loaded when the figure is drawn, the notes as small quiet pills, a part with
  no element named in a dashed pill).
- `kit/bloom.ts`: `WAYS` and `wayAt(place)`, the colourways a set takes in turn. The primitives'
  demo card and anatomy take theirs from the component's place among the components (`place`,
  written by the generator), so neighbouring pages never share one.
- **`::start:tabs kind="select"`** (`markdown/tabs.tsx`): one picker in place of the row of
  tabs, each choice with its framework's mark, for a choice made once for the page.
- **A default that is not the first** (`defaultVariant` in docs-core's config,
  `defaultCombination` in the provider's): the variants and combinations keep the order they
  are shown in, and the one a page's shared URL leads to, and a reader who has chosen nothing
  sees, is picked from them by the site (its framework's Base UI or Ark UI, though Kirana Primitives is
  listed first).
- **A chat runtime, chosen once for the site** (`runtime.ts`, `markdown/runtime.tsx`): the AI SDK
  or TanStack AI, kept as the framework is. A preview with `runtimes="ai-sdk,tanstack-ai"` draws
  its item on the reader's runtime (TanStack AI's is the twin `<item>-tanstack-ai`); the switch, tabs
  as the bases are, is at the end of the page's bases row (`::frameworks runtimes`, set by
  docs-core when the page shows a chat demo); `<!-- ::start:runtime tanstack-ai -->` … `<!-- ::end:runtime -->`
  is a page's text for one runtime, the others hidden but kept for search, and headed by its
  runtime in the markdown twin (docs-core's `runtimeBlocks`, `plainRuntimes`).
- **The chat runtime's packages in an installation** (`::installation … runtimes="ai-sdk,tanstack-ai"`):
  under the component's install, a step installs the reader's chat runtime for the framework shown
  (`runtimePackages` in `runtime.ts`: `ai` and `@ai-sdk/<framework>`, or `@tanstack/ai` and
  `@tanstack/ai-<framework>`, with what a framework without an adapter does instead).
- **`::components-matrix`** (`markdown/components-matrix.tsx`): where each component of a section
  is, as a table. A row per component, a column per variant (a framework and a headless library,
  the library as its mark with its name and count in a tooltip), a dot linking to the page where
  there is one; a component one library has alone carries that library's mark after its name. It
  reads the provider's `pages`, and narrows to one framework, to the components one library has
  alone, or to those missing somewhere.
- **`::section-cards` takes `index` and `columns`**: the index's URL where it is not the
  section's slug (the primitives' components, whose list drew nothing for it), and `columns="3"`
  for a long list as smaller cards.
- **Every base has a mark** (`base-logos.tsx`): ui-sdk draws Vercel's and Kirana Primitives
  Kirana's, by the maintainer's choice, so the frameworks row and Get Code show them too.
- **`::install` takes `script` and several commands**: `script="format lint build"` writes the
  project's own scripts as each package manager runs them (`npm run lint`, `pnpm lint`,
  `deno task lint`), and `run` and `exec` take several commands separated by `;`, one line each.
  A page writes no `npm` or `npx` line in a shell fence: every command a reader runs in a project
  of their own is this block, so it follows their package manager.
- **No `motion`**: the active tab's plate, the sidebar's highlight and the table of contents' mark
  slide by CSS transitions (`tokens.ts`' `slide` curve, none under `reduced`), measured from the
  DOM: the contents' mark and the sidebar's highlight are one element each, placed by `translate`;
  the tab's plate, drawn in each active tab so the server's page has it in place, slides from the
  last one's box (`useSlidingPlate`). The sidebar's highlight no longer renders the sidebar on
  every hover. 44 KB gzip off every docs page.
- **`::section-cards` reads each page's description from `pages`**, the nav listing titles alone.
- **`rewrite` in docs-core's config**: a variant's page, once narrowed, changed for that variant
  (here, its shared samples in its own language); what it throws is told for every page together.
- **A comment inside a sample stays**: the notes for tools are dropped outside code fences alone.
- **`::only` blocks nest**: a block inside another is narrowed from the inside out. The first
  `::end:only` closed the outer one before, and the inner block's text stayed on every variant.
- **A chat demo's runtime switch on a page with no row of bases**: `::preview … runtimes="…"` on a
  guide (no variant) draws the runtime's switch beside its framework picker, since the row that
  holds it on a component's page is not there.
- **Both packages type-check with `exactOptionalPropertyTypes`**: an optional prop or field that is
  passed `undefined` is typed `?: T | undefined` (`HeadingAnchor`'s `id`, the brand icon's, the
  docs page's, the code block's and the provider's props), and docs-core's manifest casts a page's
  `status` to the defined type it spreads only when set. Types alone; a candidate for the Kirana
  copy, which then type-checks a site that turns the option on.
