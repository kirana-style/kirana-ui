# Workflows

## Adding a component

```mermaid
flowchart TD
    A["Where is it from?"] --> B{"Tailwind-based?<br/>(shadcn, a registry, a snippet)"}
    B -->|yes| C["Port it: porting-from-tailwind.md<br/>kirana-style migrate tailwind"]
    B -->|no, headless/unstyled| D["Style it directly against the tokens"]
    C & D --> E{"Does a shared module already cover<br/>this chrome?"}
    E -->|yes| F["Reuse control / overlay / menu / check"]
    E -->|no| H["Its own styles/&lt;name&gt;.styles.ts"]
    F & H --> I{"New tokens needed?"}
    I -->|"a raw scale value"| J["core/scales.ts as a constant"]
    I -->|"changes per mode or design"| K["core/tokens.ts<br/>as a light-dark() pair"]
    I -->|"parent hands to child"| L["core/context.ts"]
    I -->|no| M["skip"]
    J & K & L & M --> N{"Reads an ancestor or sibling?"}
    N -->|yes| O["Add a relation, apply its anchor on the element whose state is read"]
    N -->|no| P["skip"]
    O & P --> Q["markup per base in bases/, its previews and docs page"]
    Q --> R["vp run check, styles, build, registry"]
    R --> S["Update catalogue.md"]
```

Concretely, for a component that arrives as Tailwind:

1. **Read the classes before writing anything.** Sort them into self-state,
   ancestor, descendant and sibling. That sort decides the whole shape.
2. **Check the catalogue.** Most chrome already exists. A new popup reads
   `overlay.styles.ts` and `menu.styles.ts`; a new field `control.ts`.
3. **Swap the dependencies.** `cn` → `sx={[…]}` on elements and
   `{...styleProps(…)}` on Base UI and React Aria parts, `cva` → a variant's
   handles in the style module, an icon → `IconPlaceholder` naming it in every
   library (`lucide="…" tabler="…" hugeicons="…" phosphor="…" remixicon="…"`),
   `@/components/ui/x` → a relative import, `className` → `sx`.
4. **Read the compiler's diagnostics.** `vp run styles` checks the registry with
   `registry/kirana.config.ts`, `vp run build` prints every app's, and
   `bunx kirana-style check registry` lists every one with its source line. Errors fail the build; warnings name
   real risks (`ambiguous-precedence`, `mixed-logical-physical`,
   `sx-on-external-component`). `unresolved-import` means an import did not
   resolve — usually dependencies are not installed — so every token behind it
   compiled as a runtime value.
5. **Verify against the source** if one exists, with the computed-style diff
   below.
6. **Give a registry component its page.** Port upstream's `<item>-demo` on every
   base it has (`registry/bases/<base>/examples`, listed in that base's
   `previews.ts`), and write `apps/site/content/docs/components/<item>.md`:
   upstream's page for that component, section for section (its preview, an
   `installation` embed, usage, composition, every example with its docs demo,
   the API reference), from its `base` and `aria` copies, with Kirana's own words
   only where Kirana differs (`sx` for `className`). Upstream's docs demos
   (`apps/v4/examples/<base>/`) port as a block's cards do (`kirana-style migrate
   tailwind`, "Adding a block"), wrapped in the preview's frame (`page.example`);
   each preview's code panel then comes from the builder (`/r/demos/<item>.json`),
   with no step of its own. Its `<item>-example` page (upstream's
   `bases/<base>/examples/`) ports the same way but is a page, not a demo: it
   renders `ExampleWrapper` at its root, with no `page.example` around it, as
   upstream's do, and is stamped with `vp run upstream -- accept <item>-example`. Its `<item>-rtl` demo goes under **RTL**, before the
   API reference, with `direction="rtl"` on the preview; it imports
   `useTranslation` from `../components/language-selector` and sets its own
   `dir`, as upstream's. The `installation` embed is
   both CLIs and the manual steps, with every file the item installs. That one
   file is the
   component's page for every framework and base it has: list them in its
   frontmatter, `variants: [react/base, react/aria, vue/ark]`, in the order
   `apps/site/src/lib/variants.ts` gives (the content generator fails when they
   differ from the frameworks the registry has markup for), and the generator
   writes a page for each, at `/docs/components/<framework>/<base>/<item>`. A
   guide to building a component from others, as upstream's Data Table and Date
   Picker, has no item of its own: it takes the variants of the item it builds
   on (`BUILT_ON` in `apps/site/scripts/generate-content.ts`). Say where they
   differ:
   - `<!-- ::start:only react/base,react/aria -->` … `<!-- ::end:only -->` for
     a passage only some variants have (shadcn/ui's CLI is React's, a note is
     one base's);
   - a `tabs` block whose headings are variant labels (`### Base UI`, `### Vue`,
     or several sharing code, `### Base UI, React Aria, Solid`) for the usage:
     each page keeps its own section;
   - a block may hold others, for what differs inside it;
   - **a sample outside any block is written once, in JSX**, and each page has it in its own
     framework's code (`apps/site/src/lib/framework-code.ts`): `<Field>` is a template on Vue,
     `<div kuiField>` on Angular, from the registry's own parts. The tables and the prose follow:
     `onValueChange` is `@value-change` on Vue and `(valueChanged)` on Angular, `ReactNode`,
     `className` and `render` what each has for them. What has no counterpart by rule (a component
     written out, a hook, a child that is a function) fails the content task, naming the page, the
     heading and the variants: write it for each framework in `::only` blocks, from that
     framework's own example (`registry/bases/<framework>-<base>/examples/`);
   - a heading stands inside the block it heads: every heading of each variant's
     page has something under it, and the install command is on all of them, or
     the content task fails naming the page, the heading and the variants
     (`apps/site/src/lib/empty-sections.ts`);
   - an embed's `combinations="…"` for the variants it can show: a preview whose
     demo a framework lacks is left off that framework's page. The content
     generator holds the list to the registry (`apps/site/src/lib/preview-bases.ts`):
     a preview listing two or more combinations must list every variant of the
     page that has its example (`registry/bases/<framework>-<base>/examples/<item>.*`),
     is inside its enclosing `::only` block or variant tab, and has no override,
     or the build fails naming the file, the line, the item and the variants. A
     preview with one combination is a deliberate pin and is not checked; an item
     shown in several per-base blocks is judged in each. To leave a variant out
     on purpose, name it in `except="react/kirana"` on the embed, with the reason
     in a plain comment on the line above (the build drops it, and the preview
     ignores the attribute). An `except` naming a variant the rule would not ask
     for fails too, so it goes when the reason does;
   - and for a variant that differs throughout, an override beside the source,
     `components/<item>/<framework>-<base>.md`, which is that page whole.

   Upstream's other page parts have theirs: a guide's `<Steps>` is
   `<!-- ::start:steps -->` … `<!-- ::end:steps -->` around its h3 steps, its
   `<Callout>` a `> [!NOTE]` (`> [!WARNING]` …, each a quiet surface box like
   upstream's, only the icon differing; upstream's `**Note:**` stays in the text,
   and `> [!NOTE] Title` gives a heading), and a preview upstream sets
   on `bg-surface` takes `surface="true"`; upstream's `hideCode` is
   `code="false"`, its `type="block"` (a block shown as on a desktop, Sidebar)
   `block="true"`, and its `figcaption` `caption="…"`. A preview is a frame, so
   a demo's CSS breakpoints read the frame's width (about 650px on a wide
   screen) where upstream's inline demos read the page's; its scripts are told
   the page's width (`useIsMobile`, a drawer's side), and a demo that hides
   something below a breakpoint the frame does not reach (`hidden md:flex`)
   takes `wide="true"`, a frame the page's width, centred and clipped. A demo
   that opens a menu, select, combobox or popover gets a frame tall enough to
   show it whole below its trigger, as upstream's overflows its box; measure it
   rather than guess. An illustration upstream shows (Sidebar's structure) is
   `<!-- ::figure light="…" dark="…" alt="…" caption="…" -->`, its files in
   `apps/site/public/images/`, its caption saying whose it is. The components
   index lists the pages itself (`<!-- ::components-list -->`); a page with
   `new: true` in its front matter is in its New Components list and carries
   the sidebar's blue dot.

   An AI Elements pattern is written the same way, in
   `apps/site/content/docs/ai-elements/<pattern>.md` with `section: ai-elements`: its demos ported
   as a component's, its `variants` every framework's bases that have each demo it previews (the
   generator checks), and its Installation naming the components it is built from, the first its
   own (`name="trace code-block"`). That file is React's page; each base of the other frameworks
   has an override, `<pattern>/<framework>-<base>.md`. The section's index lists the pattern by itself
   (`<!-- ::section-cards section="ai-elements" -->`).

   A Forms guide (`apps/site/content/docs/forms/<library>.md`, `section: forms`) is written the
   same way. Its forms are upstream's Radix ones ported to each base, so on React's page a sample
   built on a control is one `::only` block per base, with that base's props, and the finished
   form is shown whole with `<!-- ::demo-source item="…" title="form.tsx" -->`. A library with
   an adapter for each framework (TanStack Form, Formisch) has an override per other base,
   `<library>/<framework>-<base>.md`, in that framework's API, its finished form shown with
   `title="form.vue"` (`.svelte`, `.ts` …) and the demo's own parts with `parts="true"`.

   A chat demo streams a scripted conversation as upstream's do, with
   `@shadcn/helpers/ai-sdk`'s `createChat` and the AI SDK's `useChat`
   (`registry/lib/ai.ts`, upstream's `@/lib/ai`): no model and no network.

   After its API Reference, each page has **Overriding styles**, which the content task writes
   (`apps/site/scripts/style-conditions.ts`): every part that merges its caller's `sx` with
   styles of its own, and the properties those set under a condition, in words. It reads the
   compositions in the base's markup (`styleProps(a, sx)`, `:sx="[a, sx]"`, `partSx(a,
   this.sx())`) and the style modules flattened for that base and each style, as `ui add`
   installs them, so the conditions are the ones the base writes; the page shows the reader's
   style. A part that takes on another component's style, composing it (a question's Button)
   or drawing that component with its caller's `sx` (a toast's action, a `<Button
   variant="outline">` or on Angular a `<button kuiButton>`, whose options the element gives),
   names that component's page and lists only what it adds; a component of the same item it
   draws so (the command input on its field) has its conditions listed in the part's, and an
   Angular part has those of the class it extends. The markup is read with
   `apps/site/src/lib/style-conditions.ts`, which the unit tests hold. Nothing in it is written
   by hand.

   Link a component by the URL its variants share, `/docs/components/<item>`:
   every link to it leads to the reader's framework, and the URL itself
   redirects to the default.

7. **Its own words are props.** A string the component writes itself (hidden
   text, an `aria-label`, a `title`, the words a button shows when given none)
   is a prop of the part that writes it (an input on Angular), its English
   default added to `LABELS` in `lib/labels.ts` in upstream's words. Each
   framework reads it under the prop through its labels provider: React
   `prop ?? useLabels("<component>").<key>` (`lib/labels-provider.tsx`), Vue
   `prop ?? labels.<key>` in a template from `useLabels` (`lib/vue/`), Svelte
   and Solid `labels().<key>` from theirs (`lib/svelte/`, `lib/solid/` or
   `lib/solid2/`), Angular `labels().<key>` from `injectLabels`
   (`lib/angular/`). Name it by what it labels: `label` for the part's own name,
   `<control>Label` for a control it draws (`closeLabel`), `text` for words it
   shows. Every base's twin takes the same prop, and the component's page lists
   it under **Labels** in its API Reference for every variant that has it, as
   `/docs/design-system/labels` does.

If the component needs a library that is not installed, install it — but check
first whether it is really needed. Versions shared by more than one workspace
live once, in the Bun catalog in the root `package.json`
(`"workspaces": { "catalog": { … } }`), and each workspace lists them as
`"catalog:"`. A library only one workspace uses stays a plain version in that
workspace's own `package.json`.

### Adding a block

A block is ported into `registry/bases/<base>/blocks/<name>/` for each React base (`page.tsx`, its
parts in `components/`), as `login-01` and `sidebar-07` are. Then, once:

1. its title, description and upstream's categories in `registry/blocks.ts`, which the builder
   writes into the registry's item and `/blocks` reads, so its category's page lists it and the
   category joins the blocks navigation with its first block;
2. its entry in `packages/builder/src/items.ts` (its files per combination), and in each base's
   `previews.ts`, which gives it its preview page, the frame `/blocks` shows;
3. `vp run registry`, `vp run build` (the preview page and the category page are prerendered),
   and `vp run conformance -- --pages <name> --styles all` against upstream's site.

A block of many cards (`preview`, `preview-02`) is ported with `kirana-style migrate tailwind`, from a
scratch folder whose `kirana.config.mjs` adds `@kirana-style/preset-scales/preset` and points
`utilities.scales.color` and `radius` at `registry/core/tokens.ts`'s `theme` and `radius`,
`fontSize` at `registry/core/scales.ts`'s (the type scale, where the preset's are constants), and
`utilities.variants` at the eight `style-*` conditions. Its output then needs what Tailwind's
cascade does and Kirana's per-entry merge does not:

- a card's style on a registry component replaces that component's value in every style, so each
  property but the colours is `{ "*": null, base: … }` (upstream's per-style rules sit in
  `@layer base`, under every utility);
- a bracketed text size is on the type scale (`text-[0.65rem]` is `fontSizeOf("0.65rem")`) where the
  grammar's `fontSize` names the function, `arbitrary: "fontSizeOf"`, as `vp run upstream`'s does;
- under a card's `text-*`, a component keeps its own line height in the styles where it sets
  `leading-*` (Tailwind's `--tw-leading`) and takes the size's where its line height comes with its
  size: read it per style from upstream's `registry/styles/style-*.css`;
- `p-*`, `m-*` and `inset-*` are the shorthands, a gradient is a `backgroundImage`, `border` needs
  no `borderStyle` (the reset's is `solid`), and the composition variables (`compose[…]`) resolve
  to the values a hand port writes;
- an upstream custom property a component reads through a context (`--cell-size`) is the context's
  key (`calendarCtx.cellSize`), and Recharts becomes TanStack Charts by hand.

### Adding a chat demo

A chat demo (an AI Elements pattern, a Message Scroller or Trace demo) streams a scripted
conversation through `@shadcn/helpers`, with no model or network. It is written twice, beside
each other in the base's `examples/`: `<demo>` on the AI SDK (`lib/ai.ts`, the framework's AI SDK
chat) and `<demo>-tanstack-ai` on TanStack AI (`lib/tanstack-ai.ts`, the framework's
`@tanstack/ai-*` package; on Solid 2, `lib/solid2/tanstack-chat.ts` over `@tanstack/ai-client`),
the same UI and the same conversation. A twin's parts live in `components/<demo>-tanstack-ai/`,
since a demo's code shows the files of its own folder. What TanStack AI's connection cannot carry
is drawn the closest honest way and said in the page: a source or data part becomes a tool call's
output, an approval is TanStack AI's `needsApproval` interrupt, a `thinking` part counts as
running while it is the streaming message's last part.

On the page, the demo's preview names both runtimes, `<!-- ::preview item="<demo>"
runtimes="ai-sdk,tanstack-ai" … -->`, and a toggle beside the framework's picker swaps the twin
in, the reader's choice for the whole site. Text for one runtime sits between
`<!-- ::start:runtime ai-sdk -->` (or `tanstack-ai`) and `<!-- ::end:runtime -->`, under a heading
both share (`## In a Chat`, `## Helpers`), never a heading inside a block. The builder publishes
each twin's code beside its demo's (`/r/demos/`).

TanStack AI's own guidance comes with the package: `vp exec intent load @tanstack/ai#ai-core`
(and its sub-skills, `#ai-core/chat-experience`, `#ai-core/tool-calling`), through TanStack
Intent, which `package.json#intent.skills` allows for `@tanstack/ai` alone.

### Adding a chart

A chart is ported from upstream's `registry/new-york-v4/charts/<name>.tsx` (the one place upstream
has its charts) into `registry/bases/<base>/charts/<name>.tsx` for each React base, on TanStack
Charts: a `defineChart` definition beside the card, as `chart-area-default` and the others are. A
config colour is a token (`theme.chart1`); Recharts' angles start at 3 o'clock and turn
counter-clockwise, TanStack Charts' at 12 and clockwise, so a pie or radial chart starts at
`Math.PI / 2` and ends at `Math.PI / 2 - Math.PI * 2`. What Recharts does by itself is written
out:

- **The value axis.** Upstream hides it and draws the grid on its ticks, which Recharts rounds
  its own way (0 to 320 in steps of 80 for a top of 305). `niceTicks(values)` gives that domain and
  those ticks; the scale takes `scaleLinear().domain(ticks.domain)` and the hidden axis
  `hiddenAxis(ticks.ticks)`. A shown axis puts `ticks.values` on its own ticks.
- **Stacked areas.** Each row's layers are worked out once, bottom to top in the order Recharts
  draws the series: an `areaY` with the series' raw value as `y` between `y1` and `y2` (so the
  tooltip reads the raw value), and the top edge a `lineY` on `y2`, wrapped in `decorative()` so
  it adds no tooltip rows. Recharts' area stroke is its top edge only; an `areaY` stroke outlines
  the whole shape.
- **The active dot.** Recharts draws one on each series at the hovered point: a `dot` wrapped in
  `whenFocused(…, { match: "x" })`, `r: 4` (or the chart's `activeDot` radius), the series' colour
  with a 2px ring in the background colour. A per-row colour is a `color` channel with the chart's
  `color` scale; `dot`'s `fill` is one colour.
- **The tooltip cursor.** Where upstream leaves Recharts' cursor on (no `cursor={false}`), a bar
  chart's is the focused band in the muted colour, `whenFocused(bandX(…, { fill: theme.muted }))`,
  and a line chart's a rule, `whenFocused(ruleX(…, { stroke: theme.border }))`.
- **The tooltip's order.** Recharts lists the series in the order it draws them; TanStack Charts
  top to bottom. A stacked or multiple-series chart gives the tooltip `sort`, by the series' order.
- **Labels** (`LabelList`) are `text` marks, `decorative()`, offset with `dy`.
- **Text sizes in a definition** (a `text` mark's or a tick label's `fontSize: 12`) are pixels:
  TanStack Charts takes only a number, writes it as the SVG text's `font-size` and lays the chart
  out with it (a tick label's distance from its axis, the margins it measures), so they stay
  Recharts' sizes and do not follow `font.scale`. The tooltip and the legend are the container's
  text, on the type scale, and so is text the registry draws over a chart itself
  (`chart-radial-label`'s arcs, `fontSizeOf("11px")`).
- **A legend** is `legend={<ChartLegendContent />}`: the chart then fills what the legend leaves of
  the box. Where upstream gives the chart negative margins to keep it whole under its legend (the
  radar's `margin={{ top: -40, bottom: -10 }}`), the legend's own margins pull it over the chart's
  foot instead, so the chart keeps the box.

Pies, radars and radial charts are TanStack Charts' polar entry (`@tanstack/charts/polar`):

- **The radius.** Recharts takes its 5px margin off before the 80% radius: `polar({ inset: 5,
  radiusRatio: 0.8, … })` (`inset: 10` where upstream sets a 10px margin). A radial chart's bars
  sit in Recharts' bands, `barCategoryGap` 10% and a bar 80% of its band in whole pixels:
  `radius: radialBands(categories, innerRadius, outerRadius)`.
- **Drawing the tooltip must not reach** (a radar's areas and grid, a pie's labels, a donut's
  text, a radial chart's track) is a polar container of its own wrapped in `decorative()`, over
  or under the interactive one with the same `scales`: `decorative` inside a `polar` leaves its
  children interactive. A centre label sits in a container whose angle scale is radians
  (`scaleLinear().domain([0, Math.PI * 2])`) at `angle: () => 0, radius: () => 0`.
- **A radar's tooltip** reads a `radialDot` of long rows (month, series, value) grouped by
  `z: "series"`, `r: 0` and `r: 4` when focused, with `focus: focusGroupAngle`, so every series at
  the month is listed, as Recharts does.
- **A radial chart's tooltip** that lists every part wherever the pointer is on the bars (the
  stacked one) reads unseen arcs, one per part over the whole sweep (`fillOpacity: 0`), with
  `focus: "group-y"`: TanStack Charts' own focus presets hit-test the shapes, a custom strategy
  does not.
- **Labels along a curve** (Recharts' `position="insideStart"` on a radial bar) have no TanStack
  Charts counterpart, since its text is straight: Recharts' own `textPath` arcs, in an SVG over
  the chart's centre (`chart-radial-label`).
- **Upstream's site is Recharts 3**, which draws no pie labels (`chart-pie-label`,
  `chart-pie-label-list`) and scales a stacked radial chart's angle to its largest part alone:
  those are drawn as upstream meant them, the labels shown and the stack the whole half ring.

Then, once:

1. its title, description (the file's own `description`) and type in `registry/charts.ts`, which
   the builder writes into the registry's item and `/charts/<type>` reads;
2. its entry in each base's `previews.ts`, the frame the charts page shows;
3. `vp run registry`, `vp run build`, and `vp run upstream -- accept` for its stamp.

## Removing a component

```mermaid
flowchart TD
    A["Delete its markup in every base<br/>bases/&lt;framework-base&gt;/ui"] --> B["Delete styles/&lt;name&gt;.styles.ts"]
    B --> C["Delete its examples and their previews.ts entries"]
    C --> D["Delete its item in packages/builder/src/items.ts<br/>and its docs page"]
    D --> E{"Any context token or surface/alpha token now unused?"}
    E -->|yes| F["Remove it from core/context.ts or core/tokens.ts"]
    E -->|no| G["leave"]
    F & G --> H{"Was it the only user of a dependency?"}
    H -->|yes| I["bun remove it<br/><i>and its catalog entry, if now unused</i>"]
    H -->|no| J["leave"]
    I & J --> K["grep the name across the repo"]
    K --> L["vp run check, styles, build, registry"]
    L --> M["Update catalogue.md"]
```

The checklist, in grep form:

```bash
NAME=drawer
grep -rln "$NAME" registry apps/site packages  # markup, styles, examples, pages, items
grep -n "${NAME}Ctx" registry/core/context.ts
```

Unused constants and tokens cost nothing in the stylesheet — Kirana emits only
what a compiled style references — but they are still a second name for nothing.
An anchor left applied with no reader is the `relation-unused` warning; a reader
left with no anchor is the `relation-without-anchor` error.

**What is exclusive and what is shared.** Safe to delete with the component:

- its markup in every base, its style module and its examples
- relations declared in its style module (`drawerScope`)
- context tokens named after it (`toastCtx` for Toast)

Not safe without checking — these are shared:

- anything in `core/scales.ts` (the vocabulary, not per-component)
- `theme` and `alpha` tokens
- `surface` tokens — named by intent, not by component. Grep before removing
- `styles/control.ts`, `overlay.styles.ts`, `menu.styles.ts`, `check.styles.ts`
- a relation another component's module reads (`collapsibleScope`, `fieldScope`)

## Verifying a port

Screenshots miss a pixel of line-height, a wrong easing curve, and a variant that
quietly dropped a state. Compare computed styles instead.

### The conformance harness

The harness lives in [kirana-lab](https://github.com/kirana-style/kirana-lab)
(`packages/harness/conformance`); here it compares the site's preview pages with
the same pages on shadcn/ui's own site, element by element, in Chrome through
Playwright (`vp run conformance`, [below](#against-shadcnuis-own-site)). The full
method, what to prepare and how to read a report are in its README.

It walks every `[data-slot]` element, portals included, at three widths in light
and dark, and reads the property list below plus `::before` and `::after`.

Colours are normalised by letting the browser convert them to one space: set
`background-color: color-mix(in srgb, <colour> 100%, transparent)` on a probe
element and read the computed value back. A canvas `fillStyle` does **not** work
in current Chrome: it keeps `lab()` and `oklch()` strings as written.

### What to compare

The page at rest is only half of it. Most of the bugs found in the ported
components only showed up in a state.

```mermaid
flowchart TD
    A["Both pages render the same item<br/>in the same structure"] --> B["Every [data-slot] at rest<br/>light and dark, three widths"]
    A --> C["Each overlay while open<br/>click, hover, right-click"]
    A --> D["Rows while highlighted<br/>keyboard into the menu"]
    A --> E["Motion<br/>sample one property per animation frame"]
    B & C & D & E --> F["Triage against the harmless list"]
```

The harness covers pages at rest and, with `--states`, 20 interactive states on
any route that has their trigger: overlays open, highlighted rows, menus, hover,
focus and a toggled sidebar. Motion is checked by hand. Read more than box
and colour. A sweep that compared layout, spacing, colour and type at 1400px still
missed six visible bugs, each in a property it never read:

| Missed property                     | What it hid                                                        |
| ----------------------------------- | ------------------------------------------------------------------ |
| `text-wrap`                         | field descriptions balanced where the original wraps normally      |
| `text-decoration-line`              | links inside field, empty and item descriptions lost the underline |
| `border-style`                      | three Empties drew solid where the original is dashed              |
| `::after` position, on hover        | the sidebar rail's edge line, and the drawer bleed's side          |
| an open menu's offset and min-width | the menubar menu sat 4px off and 48px narrower                     |

Text-wrap differences also need a tight width to show.

Also compare bounding boxes: each card's position and size, and every slot's
position relative to its card. A computed-style diff only sees the properties you
list, and it missed an avatar sitting 4px low because `align-self` was not on the
list.

For motion, sample a property with `requestAnimationFrame` right after the
trigger and compare the sequences. Expect the port to start overlay motion one
frame later: Base UI needs one frame in `data-starting-style` before a transition
can run, while the original's keyframes start on mount.

When the original itself is wrong, fix the original.

### Against shadcn/ui's own site

The registry's preview pages are compared with the same pages on shadcn/ui's
site, a production build of its `apps/v4` at the manifest's commit (`next
build` once, then `next start` on port 4000, from a clone of shadcn/ui kept for
it), by the same harness in URL-pair mode: each route is loaded from both sites, with the
expected site's path rewritten. `scripts/conformance.ts` compares only the
pages a run names, on both of upstream's React bases (Base UI and React Aria): `vp run conformance -- --pages
tabs-example,login-01`, in Nova and at rest unless `--styles lyra,sera` (`all`
for the eight) and `--states` ask for more. A page an earlier run compared is
not compared again unless the change concerns it. `vp run conformance:pr`
(`--changed`) keeps the pages whose own sources reach a file changed since
`origin/main`, and stops when more than eight do, so a run names the ones the
change concerns instead; `--all` is the whole matrix, for a change that truly
reaches every page. It needs the site's Worker on 8787, upstream's site on 4000
and a kirana-lab checkout beside this repository (`KIRANA_LAB` otherwise);
`--shard 1/3` splits the routes, `--list` prints them. Upstream's captures are kept between runs
(`node_modules/.cache/kirana-ui-conformance/upstream-<pin>`), so its server is
needed only for a page not captured yet. A difference not in
`conformance/expected-differences.json` fails it; each entry there says why it
is not a bug. One route by hand:

```bash
bun conformance/compare.ts --actual http://localhost:8787 --expected http://localhost:4000 \
  --label upstream --expected-path "/preview/react/=/preview/" \
  --group '[data-slot="example"]' \
  --paths "/preview/react/base/button-example?preset=b0" [--states]
```

- **Name the design by preset code.** Upstream's preview reads `?preset=` (`b0`
  by default) over any axis parameter, so `?style=lyra` still shows Nova there.
  Each style's code is upstream's own `encodePreset({ style })`: Nova `b0`, Vega
  `bIkeymG`, Lyra `buFywKm` (upstream rewrites it as `buFywLo`, with Lyra's
  radius), Maia `bbVJxYW`. The site reads the same codes.
- **Upstream's examples are ported with their layout**, in
  `components/example.tsx`'s frame. `--group` pairs elements within each titled
  example rather than across the page, so a section whose components the registry
  lacks is left out and reported once, by its title, instead of shifting every pair
  after it.
- **React Aria's `DialogTrigger` and `MenuTrigger` render no element**, so the
  harness's `dialog-open` and `dropdown-open` states find no trigger slot there:
  name it, `--trigger 'dialog-open=[data-slot="example-content"] button'`. A state
  neither page reaches is skipped without a word, so check that each one ran.

On the slice (`button-example`, `dialog-example`, `select-example`,
`dropdown-menu-example` and `login-01`, on Base UI and React Aria, in Nova and
Lyra, at rest and in every state), nothing differs beyond these, each reviewed:

| Difference                                               | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `font-family`                                            | Next.js's `next/font` names Inter `Inter, "Inter Fallback"` ahead of the shared `"Inter Variable"`; the same face, as every width shows                                                                                                                                                                                                                                                                                                                                                                 |
| `transition-property`                                    | `transition-all` is written as the properties that change                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `span[data-slot="button-label"]`                         | Button trims its text to its capitals in a label element                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| The line height of FieldLabel and of Nova's small Button | upstream's site and the copy its CLI installs disagree: the site's stylesheet keeps a line height that `cn` drops from the installed classes. The registry follows the installed copy                                                                                                                                                                                                                                                                                                                   |
| `scale: 1` and `translate: 0px` against `none`           | a dialog or popup at rest after its transition, where upstream's keyframes leave none                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `text-align: start` against `left`                       | the same in left-to-right text, and what upstream's right-to-left install writes                                                                                                                                                                                                                                                                                                                                                                                                                        |
| The select value's `text-overflow`                       | upstream's `line-clamp-1` is written as an ellipsis on one line: the same drawing, computed as `ellipsis` where line-clamp leaves `clip`                                                                                                                                                                                                                                                                                                                                                                |
| A toast viewport                                         | upstream's preview page mounts its toaster around every item                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| The heights of examples, and React Aria popups' `bottom` | an example stretches to its grid row and a React Aria popup is placed from the page's end, so both move where a section is left out; what is inside is compared one by one                                                                                                                                                                                                                                                                                                                              |
| A closed select popup's `max-height`                     | Base UI mounts it ahead, 0×0: version 1.9 gives it the available height, upstream's 1.6 none                                                                                                                                                                                                                                                                                                                                                                                                            |
| The pages' left-out sections                             | each is named in the exceptions by its title (`Area Chart › `), with what it waits for                                                                                                                                                                                                                                                                                                                                                                                                                  |
| A chart's drawing                                        | upstream draws with Recharts, the registry with TanStack Charts: the harness compares the chart's box, and the drawing is checked apart (bar, tick and grid colours, the tooltip in every style). Two differences there are on purpose: the month labels are the muted foreground, where upstream's `[&_.recharts-cartesian-axis-tick_text]` does not match Recharts 3's tick classes and leaves them `#666`; and a tooltip's figures are Tailwind's `font-mono`, where upstream's site sets Geist Mono |
| A highlighted React Aria menu row's background           | upstream's React Aria menus always carry `cn-menu-translucent-aria`, which its menu-colour switch never removes, so their rows highlight translucent in the default colour. Ours follow the menu colour, as Base UI's do upstream                                                                                                                                                                                                                                                                       |
| sidebar-07's avatar                                      | the block's `/avatars/shadcn.jpg` is a picture upstream's site serves and the site does not, so the avatar shows its fallback                                                                                                                                                                                                                                                                                                                                                                           |
| The sidebar collapsed to icons                           | upstream's bug: its sub-list stays drawn, a 12px stub with its border under the first section, because the style file's `group-data-[collapsible=icon]:hidden` loses to the component's own `flex`. Ours hides it, as the rule means; the heights above it follow                                                                                                                                                                                                                                       |
| The header separator of sidebar-07 on React Aria         | upstream's bug: the page's `data-vertical:h-4 data-vertical:self-auto` never holds on React Aria, whose separator writes `aria-orientation`, so it stretches to the header's height there. Ours is 1rem tall on both bases, as on Base UI upstream                                                                                                                                                                                                                                                      |

### Another framework against React

Vue, Svelte, Solid and Angular are built against React's pages, not upstream's:
React already matches upstream, and upstream has no copy of these bases to
compare with. `vp run conformance -- --framework vue --pages button-example`
loads each page from `/preview/vue/ark/` and from `/preview/react/base/` on the
same site and compares them as above; `--all` takes every page the framework has
that React's Base UI has too, docs demos and `-example` pages alike. A
framework's other base is named after a slash (`--framework vue/reka` loads
`/preview/vue/reka/`, `--framework react/uisdk` React's ui-sdk pages). Its reviewed differences are
`conformance/framework-differences.json`.

A right-to-left demo (`avatar-rtl`) is left to right until its preview is given
a language, so name one: `--framework vue --pages avatar-rtl --lang ar`. Both
pages are then read in Arabic. These demos have no upstream side to run against:
shadcn/ui shows them inside its docs pages only, so React's are compared with
upstream's by hand, element by element, when a style's sides change.

A component on another framework follows React's file of the same name, and
keeps its parts' `data-slot`s, so the harness pairs them. On Ark UI (Vue,
Svelte and Solid):

- **Ark's own API, React's props where they carry over.** A part passes its
  caller's props to Ark's, so a Vue page writes Ark's names (`v-model:open`,
  `default-value`, a Splitter's `:panels`); where shadcn/ui's demos lean on Base
  UI's, the part takes those too: a popup's content takes `side`, `align` and
  their offsets and hands them to its root (`registry/lib/placement.ts`, as Ark
  places a popup from its root), a Select takes `items` and value-named items,
  one value or a list, and a control takes `aria-invalid`.
- **Ark's required props are declared** in the part and passed on, so a
  project's `vue-tsc` sees them; a menu item's `value` is optional, generated
  when absent.
- **Import Ark from its package root** (`@ark-ui/vue`), never a subpath: Vite
  bundles each entry apart in development, and a context provided through one is
  not found through another. The navigation menu is the exception: no package
  root exports it, so every one of its parts imports the same subpath
  (`@ark-ui/<framework>/navigation-menu`).
- **A control is a label around its box and a hidden input** on Ark (Checkbox,
  Switch, a radio item): the label leaves the layout (`display: contents`) and
  anchors the relations the box anchors, the box takes the `data-slot` and the
  style, and `id` names the hidden input so a `Label for` reaches it.
- **The same elements as React's.** Where Ark draws another element than Base
  UI (a `div` for a `span`, a `button` for a region), the part renders React's
  through `as-child`; where Ark draws one Base UI does not (Select's root, a
  control's label), it leaves the layout (`display: contents`). A popup or panel
  leaves the page while closed (`lazy-mount`, `unmount-on-exit`), as Base UI's,
  but for a submenu's: it is mounted with its menu's, hidden while closed, and
  takes the focus once a row of it is highlighted (its first, opened from the
  keyboard, or the one the pointer moves onto) and gives it back as it closes
  (`submenu-focus.ts` on Vue and Svelte, the same functions in the item's file
  on Solid), where Ark's menu moves the focus on the next animation frame, and
  into a submenu however it opened. Opened by the pointer resting on its row, a
  submenu leaves the focus on that row, as Base UI's does (`initialFocusEl` on
  its root), and an arrow key moving off the row closes it. Escape closes the
  innermost submenu open and gives its row the focus, as Base UI's does, where
  Ark's closes the whole menu: `closeSubmenuOnEscape`, beside them, hears the
  key on the window before Ark hears it on the document. A part writes no
  attribute React's does not (Button writes no `data-variant`, which a message
  reads to find a ghost bubble).
- **A right-to-left demo gives Ark its locale.** Ark's parts write `dir` from
  the locale, where Base UI's write none, so a demo's `dir="rtl"` container alone
  is overridden: it wraps its content in `DirectionProvider :locale`, which
  `useTranslation` returns.
- **Write a boolean attribute's value.** React renders `aria-invalid` and
  `data-invalid` as `"true"`, Vue as `""`; the styles read `"true"`. A native
  input takes `value`, not `default-value`, which Vue writes as an attribute.
- **State keys per base.** A style reading a state writes it through `when()`
  with Ark's key beside Base UI's and React Aria's (`core/states.ts`), so the
  build flattened for Ark keeps it. A plain attribute Ark writes the same way as
  Base UI (`aria-pressed`, `data-orientation` on a part kirana-ui draws) needs
  nothing; one that matches another base's part too gets that base's marker
  (`[data-rac]` for React Aria, `[data-scope]` for Ark, a library's own, as
  `[data-separator]`), since the site serves every base's keys at once.
- **A demo's own selector names Ark's attribute** where React's element carries
  Base UI's: Ark writes `data-state="open"` where Base UI writes `data-open` (a
  collapsible's root), `data-panel-open` (its trigger) or `data-popup-open` (a
  menu's trigger). Where upstream's selector matches nothing on React's element
  (`data-open` on a trigger), the copy keeps it, so it draws nothing there
  either.
- **Svelte merges the caller's `class` last.** A Svelte part writes
  `sx={[own, className as Sx]}`. Kirana merges a `class={className}` beside an
  `sx` after it too, and a spread's class and style reach an `sx` beside them,
  but the registry keeps the one form; its `asChild` children name
  `class={props().class} style={props().style}`, which is harmless
  (`docs/architecture.md`).
- **Ark's motion is keyframes.** Ark keeps a closing popup mounted only while
  an animation runs, so where Base UI's motion is a transition on its first
  frame and exit, Ark's is keyframes on its `data-state` (`presence`): Sheet's
  slide, Drawer's travel from `--closed-transform`, a collapsible panel's
  height over Ark's `--height`. Where Zag writes a part's transform inline (a
  drawer's), the keyframes animate that property and win over it.
- **Text keeps React's white space.** JSX drops white space that holds a line
  break; a Vue template keeps one space there. Inside an element that draws its
  text inline (a code block's title, beside its icon) or keeps white space
  (`pre-wrap` code), the text sits against its neighbours (`<Icon />Terminal`,
  `<CodeBlockContent>{{ code }}</CodeBlockContent>`), and a string holding line
  breaks stays an interpolation (`{{ "$ node --version\nv24.18.0" }}`).
- **A library's model where Ark has none of its own.** Calendar draws
  react-day-picker's elements and attributes (`data-selected`, `data-outside`,
  `data-range-*` …) from Ark's date picker's cell state, so its style module is
  React's; it takes `Date`s and day-picker's props. Combobox takes Base UI's
  `items` and filters them for Ark's collection, its list and collections
  drawing each match through a scoped slot (`v-slot="{ item }"`). Command is
  cmdk's model on Ark's listbox: items register from the markup, what is typed
  filters them, the first match is highlighted as cmdk's `data-selected`.
  Navigation Menu teleports each panel into the viewport, which Zag measures
  (`--viewport-*`).
- **A prop given markup is a slot.** React's `tooltip={<ChartTooltipContent />}`
  or a render function child is a named or scoped slot on Vue
  (`<template #tooltip>`, `<ComboboxList v-slot="{ item }">`), a snippet on
  Svelte (`{#snippet tooltip()}`, `{#snippet children({ item })}`), and React's
  own prop or function child on Solid. A part whose own children go inside the
  element given to it, as Base UI's `render` keeps them (Combobox's trigger and
  its chevron), hands them to the caller's `asChild` as its second argument.
- **A part's shared state is a context the caller's tree reads** on Svelte and
  Solid (Command's items and query, Combobox's filter, the sidebar's open state,
  a chart's focused points): getters over runes or signals, so every part
  follows it.
- **Base UI's API where a page calls one.** Drawer takes Base UI's physical
  sides and `disablePointerDismissal`; a Button rendered as
  its child (`as-child`) labels the text written inside that child, as React's
  labels its children inside the element it renders, while text a part passes
  on through a slot of its own stays bare, as Pagination's links. Svelte's and
  Solid's Button label the text nodes in the page, which cannot tell a
  component's text or a fragment's from its own: a Button whose text React leaves
  bare (a `ComboboxValue`, a date range in a fragment) takes `labelText={false}`. A demo's
  helpers have a Vue composable beside React's hook (`lib/vue/`), and Svelte's
  and Solid's their own (`lib/svelte/`, `lib/solid/`). TanStack Markdown has no
  Vue, Svelte or Solid adapter: Vue's renderer builds Vue's nodes, and Svelte's
  and Solid's draw one framework-free tree (`lib/markdown-tree.ts`). The AI
  SDK's current major has no Solid adapter either: `lib/solid/chat.ts` is its
  `AbstractChat` over signals, with Svelte's `Chat` API.

On Angular (ng-primitives):

- **A part is a directive on the element the caller writes** (`<div kuiAlert>`,
  `<button kuiButton variant="outline">`), so the page keeps React's elements
  and no wrapper element enters the layout. Its inputs are React's props, its
  `sx` input merged after its own styles (`partSx`) and bound to the host's
  `class` and `style`; `provideSxPart()` keeps Kirana's `SxDirective` off it, so
  a template writes `[sx]` on parts and plain elements alike. A part that draws
  markup of its own (Native Select's `<select>` and chevron, Breadcrumb's
  ellipsis, Field's separator, Table's scroll container) is a component on an
  attribute selector, the caller's content its `<ng-content>`, with a fallback
  where React's part has default children (Breadcrumb's chevron).
- **An attribute the caller writes stays on the element.** Angular sets a static
  attribute even when an input of the same name reads it, so a part whose input
  shares a name with an HTML attribute that styles (`align`, which is
  `text-align`) removes it (`"[attr.align]": "null"`), and a part writes no
  `data-*` attribute React's does not (a message reads `[data-variant]` to find
  a ghost bubble, which a Button's would match).
- **Write ARIA and `data-*` attributes as React does** (`aria-invalid="true"`,
  `data-icon="inline-start"`): they are attributes, not inputs.
- **An icon is a directive on its `<svg>`** (`<svg iconPlaceholder lucide="…"
  tabler="…" …>`, `registry/icons/angular.ts`), so it is the flex item a Button
  lays out and an `[sx]` styles it; a part that is an icon of its own (Spinner)
  extends the same `IconDrawing`. The library is one signal the preview provides
  under `ICON_LIBRARY`, following the design.
- **Button labels its text after it renders**, as Svelte's and Solid's do: each
  run of text is wrapped once the page is drawn and again as it changes;
  `labelText` false leaves it bare.

- **A component on ng-primitives puts its primitive on the part's host**
  (`hostDirectives: [{ directive: NgpSwitch, inputs: ["ngpSwitchChecked: checked"] }]`),
  Base UI's names as the inputs' aliases, and reads its state through ng-primitives'
  `inject…State()`. ng-primitives writes Base UI's attribute names nearly everywhere
  (`data-checked`, `data-open`, `data-active`, `aria-pressed`), so the styles' Base UI keys
  match it; a state takes an `ng` key in `core/states.ts` only where they differ.
- **Base UI's elements, not the primitive's defaults.** Switch, Checkbox and a radio are
  `span`s, as Base UI's, with a hidden input inside that takes the `id`, so a `<label for>`
  reaches it and its click bubbles to the control. ng-primitives' form-control binding clears
  an `aria-invalid` the template writes, so these parts read it as an input and write it again
  (`lib/angular/control.ts`).
- **A closed panel leaves the page**, as Base UI's do (Collapsible's, Accordion's, an
  inactive tab's, an avatar's fallback once its picture loads): `lib/angular/presence.ts`
  takes the element out and puts it back before a comment it leaves in its place, with Base
  UI's `data-starting-style` and `data-ending-style` and the height variable the motion reads,
  waiting for the exit's animations before it goes (`exitFinished`, which the popups and
  modals share): only those that end on the page's clock, since a scroll-driven one (a scroll
  fade's) or an endless one (a spinner's) never finishes.
- **Where ng-primitives has no match, the part is the registry's own:** Slider (one list of
  values, any number of thumbs, Base UI's edge-aligned geometry), since ng-primitives' sliders
  take one thumb or two. An accordion's `multiple` sets ng-primitives' `type` through its
  config, read from the host's attribute.

- **Popups are the registry's own layer** (`lib/angular/popup.ts`, on Floating UI):
  ng-primitives' overlays render a template the trigger is bound to in the caller's template,
  which a part cannot set from its code, and write `data-placement` where Base UI writes
  `data-side` and `data-align`. A root (`<ng-container kuiPopover>`, drawing no element, as
  Base UI's) provides the popup's state; its trigger writes `aria-expanded` and
  `data-popup-open`, and is a `type="button"` unless its caller says otherwise; its content,
  written in place beside the trigger, is moved into a portal and a positioner when it
  opens, with Base UI's attributes, variables
  (`--transform-origin`, `--anchor-width`, `--available-*`) and first and last frames, and
  out of the page while closed. The menus and Select add `lib/angular/menu.ts`: the highlight
  moving with focus, the keys, typeahead, checkbox and radio items and submenus. Select places
  its list over its trigger, the chosen item over the value (`alignItemWithTrigger`), and beside
  it where there is no room (the trigger near the viewport's edge, or under 100px for the list),
  as Base UI's.

- **Where a package's markup is not React's, the part is the registry's own too**, drawing the
  markup React's library draws: Input OTP (`input-otp`'s one input over the slots, the slot at
  the cursor `data-active` with its caret), Resizable (`react-resizable-panels`' group, panels
  and separators with their values) and Scroll Area (Base UI's viewport and scrollbars, the
  thumb through its variables); `angular-split` and `ngx-scrollbar` draw elements of their own.
  Sonner is `ngx-sonner`, Sonner's Angular port, whose toaster the preview mounts once.
- **Measure once rendered, not at the next frame.** A size read by a `ResizeObserver` or a
  `requestAnimationFrame` arrives late, or never, in a page the browser does not draw (a
  background tab, a headless comparison): read it after render too (`afterNextRender`,
  `afterRenderEffect`), and on the events that change it (`load` inside a scroll area).

- **A right-to-left demo reads its language from the page**, as on Vue:
  `useTranslation(translations, "ar")` (`components/language-selector.ts`) gives its strings
  and direction as signals (`t().title`, `dir()`), in the language the preview provides
  (`?lang=`, the docs' selector) or its own. Direction (`<ng-container kuiDirectionProvider>`)
  draws no element, as Base UI's, and provides the CDK's `Directionality`.

- **A part React draws as another part merges both looks itself** (Input Group's button and
  input, Attachment's action, Pagination's links): two parts on one element would each bind
  their own classes, where Kirana merges per property. It applies the other part's handle
  (`button({ variant, size })`) before its own, and Button's labels through `buttonLabels()`.
- **Where two parts share an element**, as an `as-child` writes them (`<button kuiButton
  kuiDropdownMenuTrigger>`), the outer one's `data-slot` wins, as Base UI keeps a trigger's on
  the element it renders: the parts that can be outer bind theirs (`"[attr.data-slot]"`).

- **Modals are the popup layer's state drawn as Base UI draws a modal** (`lib/angular/modal.ts`):
  a portal holding the backdrop and the content, focus moved inside and kept there, the body's
  scroll locked, Escape and the backdrop closing it (not an alert dialog's), focus back to the
  trigger, the content labelled by its title and described by its description. A drawer adds
  Base UI's viewport and, unless `modal` is false, its backdrop; its swipe and snap points are the
  custom properties Base UI's drawer hands its styles (`--drawer-swipe-movement-*`,
  `--drawer-snap-point-offset` …), written by `ui/drawer.ts`.

- **Inside a `<pre>`, every space in the template shows**: Angular keeps a `<pre>`'s
  whitespace, so Code Block's demos write a block's lines on one line, and a part drawn inside
  one (`HighlightedLine`) keeps its template on one line under `// prettier-ignore`, since the
  formatter breaks Angular templates over lines. A part React's renders as either of two
  elements, or none (Trace's demo rows), is a component drawing no box of its own
  (`display: contents`).
- **A demo's own component is an element drawing no box** (`<kui-nav-main [items]>`,
  `display: contents`, its props signal inputs), so the parts inside it lay out as React's do.
  Angular resolves a part's context through the template that declares it, not the one it is
  projected into: a part that can sit in another component's provider (a sidebar's menu button
  in a card's section) finds it around its element once drawn, as `useSidebar` does.
- **A part that renders through the caller's function takes an `ng-template`**: Combobox's list
  and a group's collection draw each match through `<ng-template let-item>`, as React's take
  `(item) => …` and Vue's a scoped slot; a part drawing no element of its own is the template
  itself (`<ng-template kuiComboboxCollection let-item>`). Combobox and Navigation Menu are the
  registry's own, on the popup layer, which re-places a popup whose anchor changes while it is
  open (the navigation menu's next trigger).
- **Calendar is the registry's own on `@internationalized/date`**, drawn as react-day-picker
  draws React's (its months, weeks and any calendar system, a Persian one through
  `createCalendar`), with react-day-picker's range rule (`addToRange`). A Button labels only the
  text that is its direct child, as React's does: text React writes inside a fragment (a range
  picker's "Jan 20, 2026 - Feb 09, 2026") sits in a `display: contents` span, which no label
  reaches.
- **A trigger says what Base UI's says**: ng-primitives' collapsible trigger writes `data-open`,
  which Collapsible's takes off for Base UI's `data-panel-open`, so a style written against
  React's trigger reads the same.
- **The AI SDK's chat is `lib/angular/chat.ts`**, the SDK's `AbstractChat` over signals, as
  `@ai-sdk/angular` builds its own, but copying each message it is handed, as React's does: the
  SDK writes a streaming message in place, and `@ai-sdk/angular` 3.0.158 keeps that object, so
  a part read through a signal input never shows its later states (a tool row stays "running"). TanStack Markdown draws
  through `lib/angular/markdown.ts`, a directive filling the element it is on from the
  framework-free tree, creating a page's own components (`components.pre`) in place.
- **A component of a block's own has a host element where Vue's has none**, so what Vue hands
  its root falls through no further: a block's `AppSidebar` takes `side` as an input and gives it
  to its `kuiSidebar`, and a component given `[sx]` (`NavSecondary`'s `mt-auto`) takes `sx` and
  puts it on its root. The host also stands between the sidebar and the inset beside it, which
  reads the sidebar as a sibling (`peer-data-[variant=inset]:`): `Sidebar` gives a
  `display: contents` host its scope and state as well, so an inset's margins follow it.
- **Which part's slot an element shows follows React's nesting.** A trigger rendered into another
  part (`<SidebarGroupLabel render={<CollapsibleTrigger />}>`) shows that part's slot, and one
  rendering the part (`<CollapsibleTrigger render={<SidebarMenuAction />}>`) its own. A trigger's
  slot is bound, so it wins on a shared element; for the first case, the trigger takes the
  part's slot (`<button kuiCollapsibleTrigger kuiSidebarGroupLabel
  dataSlot="sidebar-group-label">`).
- **A table row a component draws goes on the `tr`** (`<tr kuiTableRow
  [kuiDraggableRow]="row">`, `dashboard-01`), never inside a `display: contents`
  host: a host around each row makes every row its host's last child, and the
  body's `tr:last-child` rule takes every row's border. A component reads a
  required input only once Angular has set it, in an `effect` or later, never in
  its constructor (`NG0950`, which stops the rest of the view from updating). A
  TanStack cell is a component given its inputs and outputs
  (`flexRenderComponent(SelectCell, { inputs, outputs })`), drawn by
  `*flexRenderCell`; one it draws inside a row can `inject()` that row.
- **A primitive's state is held when its part is made** (`lib/angular/own-state.ts`):
  ng-primitives shares one state signal between a primitive and others of its kind nested inside
  it unless it provides its state with `inherit: false`, the last made setting it, so a tab panel
  holding a tabset read its nested tabset's last panel's state and never opened. A part reading a
  primitive's state later takes `ownState(inject…State())`.
- **A chart is TanStack Charts' Angular adapter** (`<tanstack-chart>`) inside the container
  (`ui/chart.ts`). React's `tooltip` and `legend` props are an `<ng-template kuiChartTooltip>`
  and a `<div kuiChartLegendContent>` inside it, and `formatter` in markup is an
  `<ng-template kuiChartTooltipRow>`. Import the directive with the template that uses it, or the
  container never finds it and the chart has no tooltip, with no error. The adapter's element
  draws no box (`display: contents`): its own surface is the flex item, filling the container's
  width and, with a legend, the height the legend leaves; as a box of its own it kept the width the
  chart was first drawn at and pushed a legend out of the container. A config's `icon` names
  the icon in each library, as an `iconPlaceholder` takes them, since a template can't draw a
  component held in data. The container measures its box once the page's fonts have loaded, and
  the marks wait for it (`data-entering`), so the first draw is at the box's width. A chart's state (the
  interactive ones' series, range or month) is a signal on the component, its definition a
  `computed` of it.

On a framework's other bases (Reka UI, Bits UI, ui-sdk, Kirana Primitives):

- **The same public API as the framework's first base.** A part on Reka UI
  takes what its Ark UI twin takes (`default-value`, `v-model:checked`,
  `:items`, `multiple`, a content's `side` and `align`, a checkbox's
  `checked-change`, a menu item's `close-on-select`) and turns it into Reka's
  own inside the part, so the framework's examples, blocks and charts are the
  same files on both bases (`registry/bases/vue-reka/` holds copies of
  `vue-ark/`'s). An example uses a part only when that part exists on the
  base; the builder lists a component for a base being ported once its markup
  is written (`PORTING_BASES` in `registry/core/config.ts`), and shadcn/ui's
  export carries every React base, one being ported with the components it
  has so far.
- **Reka UI's own keys** (`reka:` in `core/states.ts`, from
  `@kirana-style/states/reka-ui`). Reka writes Radix's attributes: often Ark
  UI's strings (`data-state="open"`, `data-highlighted`), sometimes its own (a
  chosen tab is `data-state="active"`, a tooltip `delayed-open` or
  `instant-open`). The builder flattens for `reka` as for any base, so a state
  without a `reka:` key is missing from a project's install, while the site,
  which serves every base's keys, still draws it: give every state a part
  reads its key.
- **Reka's measures under the shared names.** A popup's room and origin are
  `--reka-popper-*`: the styles read them through `ANCHOR_WIDTH`,
  `AVAILABLE_HEIGHT`, `AVAILABLE_WIDTH` and `TRANSFORM_ORIGIN`
  (`overlay.styles.ts`), and a panel's height, `--reka-*-content-height`, is
  handed to the motion as Ark UI's `--height` on the part.
- **Radix's placement.** A content takes Base UI's `side`, `align` and
  offsets, and passes Reka a physical side (`physicalSide()`,
  `registry/lib/placement.ts`); Reka's own content is placed by its own props,
  with no positioner or root to hand them to.
- **A closed panel leaves the page**, as Base UI's: Reka keeps a closed
  collapsible's, accordion's or tab's element, `hidden`, and skips the opening
  motion of a panel mounted open. The collapsible and the accordion keep their
  open state themselves and mount a panel a frame before Reka opens it, taking
  it out once its exit has run (`ui/collapsible/panel.ts`,
  `ui/accordion/panels.ts`); a tab panel is in the page only while chosen.
- **A list renders its caller's slot directly** (`<template v-for … :key>` around
  `<slot :item>`), never through an inline component
  (`<component :is="() => slots.default?.(…)">`): that is a new component on every
  render, so each time the list draws again every row is unmounted and mounted
  anew. Reka's combobox popup draws again as each of its items registers, which
  made a 187-item list take seconds to open and the popup pattern loop.
- **React's elements, with Base UI's keys.** Reka draws a checkbox, a radio and
  a switch as buttons; the parts render `span`s, as Base UI's, focusable and
  pressed with Space, and the slider's track, range and thumbs as `div`s.
- **Svelte on Bits UI** keeps the same rules, with Bits' own model: its popups
  and panels write Base UI's `data-starting-style` and `data-ending-style` and
  wait for transitions, so their motion is Base UI's (`overlay.starting` and
  `.ending` have `bits:` keys), not Ark's or Reka's keyframes. Bits has no
  element factory and no `asChild`: `registry/lib/svelte/as-child.ts` and
  `Element.svelte` give a part Ark's `asChild` snippet and its props function
  on top of Bits' `child` snippet. It has no direction provider either: the
  part's `DirectionProvider` is a context of the registry's own, which each
  part reads for its `dir`. The drawer is the registry's own swipe on Bits'
  Dialog, writing Base UI's `--drawer-*` variables; Bits has no toast. The
  context menu's content stops the release of any button but the primary one
  before its items hear it: a Bits item is chosen by a release over it, and
  the right button's, which follows the press that opened the menu at the
  pointer, would choose one as the menu opens. A submenu's content passes Bits'
  `escapeKeydownBehavior="close"`, so Escape closes the innermost submenu open and
  not the whole menu, as Base UI's does, and gives the focus to the row that opened
  it, which Bits would leave in the submenu as it closes.
- **React on ui-sdk** keeps Base UI's API on ui-sdk's parts, which already
  write Base UI's attribute names nearly everywhere (`data-open`,
  `data-starting-style`, `data-checked`), so its `uisdk:` keys in
  `core/states.ts` (from `@kirana-style/states/ui-sdk`) are mostly Base UI's
  strings. Three things differ from Base UI:
  - **Its own `data-slot`.** ui-sdk writes a slot on every part (`tabs-tab`,
    `accordion-panel`), which a prop cannot replace but an element passed as
    `render` can: each part renders under the registry's slot, in the tag Base
    UI's part has (`slotRender` in `registry/lib/uisdk-slot.ts`, the caller's
    own `render` keeping the slot). Button takes the slot a trigger hands it.
  - **One element per popup.** A content places itself (`side`, `align`,
    offsets on the content), with no positioner, so the positioner's styles
    join the content's. ui-sdk renders a popup in place, in the top layer,
    where it would inherit its trigger's surroundings (a table cell's
    `text-align`); each root takes the document's body as its `container`
    (`popupContainer()`, `registry/lib/uisdk-slot.ts`), as Base UI's portal
    does; a navigation menu's viewport is Base UI's
    positioner, popup and viewport in one, after their styles
    (`navigationMenu.viewportUisdk`, its own `--viewport-*` sizes). Base UI's
    logical sides (`inline-start`) pass as written: ui-sdk takes them as its
    `start` and `end`. A select's rows go in ui-sdk's list part, the list box
    inside the popup as Base UI's `List` is, and its scroll arrows are ui-sdk's,
    hidden with the `hidden` attribute while the list cannot scroll their way
    (`scrollArrow.hidden`). A slider's thumbs keep inside the track
    (`thumbAlignment="edge"`, as Base UI's).
  - **What it has no part for**: a Tooltip provider (a context handing its
    tooltips their delays) and a Direction provider (ui-sdk reads the `dir` an
    element is laid out in). React's Select takes Base UI's
    `alignItemWithTrigger` and does not pass it on to ui-sdk's, so its list
    opens beside the trigger. Base UI's props it names or types differently
    are turned into its own in the part: a checkbox's `indeterminate`, a
    select's `items` record, `null` placeholder, object values
    (`itemToStringValue`, its `itemToValue`) and value type, a radio group's
    value type, a drawer's `swipeDirection` (its `side`), snap points and
    `disablePointerDismissal` (`closeOnOutsidePress`), a hover card's delays
    on its trigger (ui-sdk's root takes them), a progress value's function
    child, a menu checkbox item's `value` (an id when none is given), a
    link's `active` (`current`), an input's
    numeric value, an accordion's numeric values, a menu item's
    `closeOnClick` (`closeOnSelect`). A combobox keeps Base UI's function
    children: the root hands its `items` to the list's, a group's to its
    collection, and the value's hands each chip it returns its value, in
    order; its popup is placed against the input's group, or the trigger when
    the input is inside the popup, as Base UI's is. ui-sdk registers its
    `--available-*` as not inherited, so the combobox's content hands its room
    on as `--uisdk-available-*`, the last fallback of `AVAILABLE_HEIGHT` and
    `AVAILABLE_WIDTH` (`overlay.styles.ts`). A menubar's menus are the dropdown menu's parts under the slot it
    hands them (`slotOf()`). The toast keeps Base UI's manager (`toast.add`,
    `close`, `promise`) over a ui-sdk toaster, hands ui-sdk's stack variables
    on under Base UI's names (`--toast-offset` as `--toast-offset-y` …) and
    writes Base UI's `data-behind` and `data-expanded` on its content. A
    drawer's popup takes focus as it opens (`initialFocus="content"`),
    as Base UI's does, where ui-sdk's default goes to its first field.
    Type-check after copying examples over (`vp check`): the
    preview app does not see them, its previews loading through a glob.
  - **Its keys in every per-base table**, `when()`'s and a style module's own
    (`IN_VERTICAL` in `tabs.styles.ts`, `OPEN` in `collapsible.styles.ts`):
    ui-sdk writes Base UI's attributes, so on the site Base UI's condition
    draws ui-sdk's parts too and only a flattened install loses a missing row
    (`vp run registry` says so). A `uisdk:` key is no broader than its twin's:
    a bare `[data-disabled]` also matches React Aria's parts, where Base UI's
    `:disabled` is the checkbox's key.
- **Vue on ui-sdk** keeps Vue's Ark UI parts' API (`as-child`, `v-model`,
  `v-model:checked`, `v-model:open`, a select's `items`) on ui-sdk's parts,
  which have React's structure and names. ui-sdk's Vue parts override a
  `data-slot` as React's do, and take a `render` slot instead of an element:
  `UisdkPart` (`registry/lib/vue/uisdk-slot.ts`) renders a part through it under
  the registry's slot (`slot-name`, not `name`, which a form field passes on to
  the part; or a slot the caller hands it), as the tag Base UI's part has or,
  with `as-child`, as the caller's element. Attributes that must win over
  ui-sdk's on an element a `render` slot draws are merged in script
  (`{ ...props, ... }`), not as separate bindings after `v-bind`. A part's own `<slot />`
  arrives as a fragment, read through; a child that names its own slot keeps
  it (a sidebar's menu button inside a tooltip trigger stays
  `sidebar-menu-button`). When that child is a component, the vnode hooks
  ui-sdk binds a part with are handed the component's first element, and the
  child sits under a node of its own: a component's `el` is an anchor when
  its root is a fragment (a template comment before the root makes one in
  development), which ui-sdk would skip or take for the element. `Element` gives the parts on Ark's factory (Button, Badge, Item …) an
  `as-child` element; `popupContainer()` is React's. The input OTP and the resizable are
  ui-sdk's own (Vue has no `input-otp` or `react-resizable-panels`): the
  resizable writes react-resizable-panels' `data-group` and `data-separator`,
  so the shared `uisdk:` keys hold, and both carry `*Uisdk` handles for what
  those libraries write inline. The reviewed differences of React's ui-sdk
  base are ui-sdk's core's, so their routes cover both
  (`(react|vue)/uisdk/`). Where React keeps a library of its own (cmdk,
  react-day-picker, Sonner's), Vue's ui-sdk base takes ui-sdk's part and draws
  that library's markup on it:
  - **Command** is ui-sdk's command under cmdk's attributes (`cmdk-item`,
    `cmdk-group-heading`, a heading with no slot); the style module reads
    ui-sdk's `data-highlighted` and empty `data-disabled` beside cmdk's
    values. ui-sdk keeps its empty message in the page as a live region; it
    takes the slot and the style only while nothing matches, as cmdk mounts it.
  - **Calendar** is ui-sdk's calendar drawn as react-day-picker's table: the
    day part is the day's button (its focus, keys and press), the cell around
    it writes day-picker's attributes from the part's state, and the month
    steps and grid carry no slot. ui-sdk hides the outside days between two
    months, and a fixed week's there, which day-picker shows, so the calendar
    draws them as outside days. Its weekday headers are ui-sdk's two-letter
    names (`weekdayNames` from `@ui-sdk/core/date`): date-fns' `cccccc` in
    English, the short names where two letters would repeat (Arabic). It
    counts Gregorian dates alone: the Persian demo's `createCalendar` is taken
    and unused.
  - **Combobox** keeps Base UI's API as React's ui-sdk one does: its list and
    collections draw every item through their slot and ui-sdk filters them,
    its popup is placed against the chips, the input's group or the trigger,
    and its trigger takes the chevron inside an `as-child` element (`UisdkPart`'s
    `after` slot).
  - **Toast** keeps Base UI's manager over a ui-sdk toaster, as React's.
- **Vue on Kirana Primitives** keeps Vue's Ark UI parts' API (`v-model`,
  `default-value`, `checked-change` given `{ checked }`) on `@kirana-ui/vue`'s
  parts, which follow Base UI's: a part is `Checkbox.Root`, its value binds with
  `v-model:value` and changes with `@value-change="(value, details) => …"`, so a
  wrapper binds the twin's `v-model` to the part's `value` and emits the twin's
  events. The plain components are copied from the Ark UI base as they are, and
  those on Reka UI's `Primitive` take `@kirana-ui/vue/primitive`'s (`as`,
  `as-child`). The parts write Base UI's attributes, so the `base:` keys draw
  them on the site and a flattened install keeps them, as for React's Kirana Primitives
  base. A part that writes text of its own (the progress value) is given no
  slot unless the caller gives one, or it draws the empty slot in place of its
  text. Most parts are Reka's renamed (`DialogContent` is `Dialog.Popup`,
  `DropdownMenuSub` is `Menu.SubmenuRoot`), and every popup is Base UI's
  Portal > Positioner > Popup, as React's Kirana Primitives parts draw it. The select
  takes `multiple` as the primitives' `values` and hands `SelectValue`'s slot
  `{ value, items }` as the Ark UI twin does; the combobox keeps Base UI's
  items-driven API on the primitives' list, which filters by each item's text.
  The combobox is generic in its items, as on every Kirana Primitives base
  (`<script setup lang="ts" generic="Value, Multiple …">`): a prop typed by a
  type parameter alone is given no runtime type, so Vue would hand a bare
  `multiple` over as `""`; typed `Multiple & boolean`, it is cast to `true`.
- **Svelte on Kirana Primitives** starts from the Bits UI base, whose parts
  already turn the Ark UI twin's props into a library with a `child` snippet:
  `@kirana-ui/svelte`'s parts take `child({ props, state })` as Bits' do, so
  most parts are Bits' renamed (`Dialog.Overlay` is `Dialog.Backdrop`,
  `LinkPreview` is `HoverCard`, `DropdownMenu` is `Menu`), each popup Base UI's
  Portal > Positioner > Popup, a checkable row's mark the primitives'
  `CheckboxItemIndicator`. What Bits lacked the base has from the primitives:
  the drawer (its swipe and snap points the primitives' own, where the Bits base
  wrote them), the toast (Base UI's manager over `createToaster`), the input
  OTP's one input over the cells. cmdk's attributes go through a spread
  (`{...{ "cmdk-item": "" }}`), which Svelte's types allow on a component.
  Resizable is the primitives' too, each panel's content in a box that fills it
  (`resizable.panelContentKirana`, on every Kirana Primitives base), and Input and
  Separator are on the primitives' on every framework.
- **Solid on Kirana Primitives** is written from the Ark UI base, one file
  per component, on Solid 2 (`@kirana-ui/solid` needs it: the base is in the
  Solid 2 app, as ui-sdk's below, and its examples, blocks and charts are that
  base's files): `@kirana-ui/solid`'s parts are
  React's with accessors (`render={(props, state) => <a {...props()} />}`), so
  each part follows its `react-kirana` twin's structure and keeps its
  `solid-ark` twin's props. Ark UI's `asChild` (called with a props function)
  is a part's `render` through `asRender` (`lib/solid2/element.tsx`), and an
  element of the design system's own that took `ark.span` is the primitives'
  `Primitive` (`@kirana-ui/solid/primitive`), with their merge rule. The preview provides each base's icon library and
  language contexts, since each base has its own copy of them.
- **Angular on Kirana Primitives** keeps the NG Primitives base's directives:
  the primitives' selectors are the registry's own (`[kuiDialogTrigger]`), so a
  registry directive takes its primitive through `hostDirectives`, exposing its
  inputs and outputs under the registry's names, and a file never imports a
  registry part and a primitive with the same selector into one component. A
  part the primitives make structural (a portal, a panel, an indicator) cannot
  be put around the caller's element by an attribute: the registry's part is a
  component whose template draws it around `<ng-content />`, its own element
  `display: contents` (`ui/dialog.ts` is the pattern). A model's change output
  is typed with `undefined` (`openChange.emit(!!$event)`). A directive generic
  in its items (`kuiCombobox`) reads them from one input, `[items]`, and every
  other input that holds an item takes `NoInfer`: Angular's compiler gives each
  input the element does not bind `any`, and one `any` makes the items `any`.
  The primitives' own root is `any` in a template for that reason, so the
  registry's directive tells its events again, typed.
- **Angular on ui-sdk** keeps Angular on Kirana Primitives' directives (its
  examples, blocks and charts are the same files), each taking ui-sdk's part
  (`@ui-sdk/angular`) through `hostDirectives`; a structural ui-sdk part (a
  popup's content, a tab's panel) is drawn by the registry's component around
  `<ng-content />`, as `<ng-template uiPopoverContent [container]="…">`.
  ui-sdk writes its own `data-slot` on every element its parts bind
  (`tabs-tab`), again on each change of the part's state, over anything the
  template or a host binding wrote, and Angular has no `render` element to
  name it through: each part calls `keepSlot("tabs-trigger")`
  (`registry/lib/angular/uisdk-slot.ts`), or an element in a template carries
  `kuiSlot="tabs-content"`, which puts the registry's slot back whenever ui-sdk
  writes its own, before the page paints. Where two parts share an element
  (`<button kuiButton kuiPopoverTrigger>`), the one passed `{ wins: true }` (a
  trigger, a close, as Angular on Kirana Primitives binds them) keeps its slot.
  An element shadcn/ui's markup leaves unnamed (day-picker's grid, a
  carousel's scroller) takes `kuiUnslotted`, and other attributes ui-sdk would
  write over the registry's markup (a day's gridcell role on day-picker's
  button, an arrow's `disabled` taken away) are held with `holdAttributes`.
  A hosted part's input the caller did not bind (a default, or a value made
  from Base UI's API) is given through `registry/lib/angular/host-input.ts`.
  Popups render into the body (`popupContainer()`), as on the other ui-sdk
  bases. ui-sdk ships plain modules, not the Angular Package Format, which
  Analog's production build links from `@analogjs/vite-plugin-angular` 3.2.1
  on, the release the preview and every Analog project Get Code starts are on;
  under Vitest the preview links the dependencies Vite optimizes itself
  (`linkTestedPackages()` in its Vite config). The installs check an Angular
  build left none unlinked.
- **Solid on ui-sdk** runs on Solid 2, in the app it shares with Solid on
  Kirana Primitives (`apps/preview-solid2`,
  `/preview/solid2/`, which `_redirects` and the site's dev server serve at
  `/preview/solid/uisdk/` and `/preview/solid/kirana/`): its Vite config dedupes `solid-js` and
  `@solidjs/web` so the registry's files resolve Solid 2 from it, and the base's
  tsconfig points them there for the types. Its files are the Ark UI base's
  moved to Solid 2 (`splitProps` → `omit`, `mergeProps` → `merge`, `onMount` →
  `onSettled`, `createEffect` → its two-function form or `createTrackedEffect`,
  `solid-js/web` → `@solidjs/web`); its parts render through `UisdkPart`
  (`lib/solid2/uisdk-part.tsx`). Kirana knows Solid 2 from
  `jsxImportSource: "@solidjs/web"`, which the app's own `tsconfig.json` names
  (Kirana does not read it from a tsconfig it extends), and
  `@kirana-style/core/solid` types `sx` on Solid 2's JSX; the app builds with
  `@solidjs/vite-plugin`, Solid 2's Vite plugin. A project installs either base
  on Get Code's Solid 2 template (`vite-solid2`), the only one the catalog
  offers them. A library with a Solid 1 adapter only is used through its
  framework-free core there (Embla, TanStack Table, dnd-kit).
- **Svelte on ui-sdk** keeps Svelte's Ark UI parts' API (an `asChild` snippet,
  bound values, callbacks given `{ open }`, `{ value }`, `{ checked }`) on
  ui-sdk's parts, starting from the Bits UI base, whose library-free parts (on
  `Element.svelte`) it copies as they are. ui-sdk's Svelte parts take a
  `render` snippet given the part's attributes, the attachment that binds its
  element among them under a symbol, and its content: `UisdkPart.svelte`
  (`registry/lib/svelte/`) draws the part through it under `slotName` (or a
  `data-slot` the caller hands it), as the tag Base UI's part has or, with
  `asChild`, the caller's element through `propsFn`. The content passes
  through, so ui-sdk's own (a progress value's text) shows when the caller gives
  none. The input OTP and the resizable are ui-sdk's own, as on Vue. Its
  helper `popupContainer()` is in `uisdk-slot.ts` beside it. ui-sdk's Svelte select mounts its closed content,
  hidden, to read the chosen label when it has no `items`, a reviewed
  difference; the others of ui-sdk's core cover `(react|vue|svelte)/uisdk/`.
  Its command, combobox, toast and calendar are Vue's ui-sdk ones in Svelte's
  form (cmdk's and react-day-picker's markup on ui-sdk's parts). A part drawn
  as the registry's Button takes it through its `asChild` snippet
  (`<Button {...props()} …>`); the combobox trigger's snippet is handed its
  chevron too. `UisdkPart`'s `element` callback (an attachment beside
  ui-sdk's) tells a modal its content's element, whose scroll animations end
  as it closes.
- **React on Kirana Primitives** keeps Base UI's API on the primitives'
  parts, which have Base UI's parts, attributes and `render` rule nearly one
  for one: most parts moved by import (Base UI's module to the primitives'
  entry; PreviewCard is HoverCard, Radio is RadioGroup's item), Base UI's
  `useRender` and `mergeProps` are `@kirana-ui/react/use-render`'s, and a plain
  part's props are `PartComponentProps<"span", State>` from
  `@kirana-ui/react/runtime`. It installs with `kirana-style ui`, and with
  shadcn/ui's CLI from the export (`react-kirana-<style>`), as every React
  base does. It writes no state keys of its own: the builder's
  flattening keeps a `base:` key for the `kirana` target (`writes` in `packages/builder/src/flatten.ts`), and a `kirana:` key in
  `core/states.ts` is only for an attribute that differs. What differs from
  Base UI, each by the registry's choice:
  - **Generic parts, generic wrappers.** A part with a value (`Tabs.Root`,
    `RadioGroup.Root`, a menu's `RadioGroup`, `ToggleGroup`, `Accordion.Root`)
    is generic in it, so its wrapper is too (`typeof X.Root<Value>`), and
    `onValueChange={setTab}` takes a state's setter. The radio group's callback
    is typed by the value alone, as upstream's examples use it: the primitives'
    `null` (a form's reset to none) reaches the caller as it is.
  - **The parts Base UI has and they do not**: the tooltip's provider (a
    context handing each trigger its delays), the select's icon (the icon
    itself), the drawer's viewport and content (the boxes themselves), the
    combobox's `Value` (its root mirrors the value for `ComboboxValue`'s
    function child) and `Collection`; a combobox chip is drawn as Base UI's
    `div`.
  - **The four that are more than an import.** The Select takes Base UI's
    `multiple` with `value` as the primitives' `values`, and Base UI's `items`
    (a list or a record) as their text labels; `SelectValue` draws a label
    richer than text, an item that is the value itself and `multiple`'s
    labels through the primitives' function child. The Combobox keeps Base
    UI's items-driven API: the list's function child renders the root's items,
    which the primitives filter by their text; `multiple` as their `values`;
    chips handed their values; `anchor` the Positioner's. The Drawer takes Base
    UI's `disablePointerDismissal` as their `dismissible`. The Toast keeps Base
    UI's manager (`toast.add`, `promise`, `close`, `actionProps`, `priority`)
    over the primitives' `createToaster`, whose options take nodes and an
    `action`; Base UI's action leaves the toast open, so its press keeps it.

Each framework's preview loads an example only when its page asks for it
(`import.meta.glob`), so a page fetches its own chunk and no other.

`vue-tsc` checks the registry's Vue markup and its demos before the Vue
preview builds, one base at a time (`apps/preview-vue/tsconfig.vue-ark.json`,
`-reka`, `-uisdk`, `-kirana`: one program for every base outgrew Node's default
heap), as `vp check` checks React's; `svelte-check` does the same for Svelte's
(`apps/preview-svelte/tsconfig.svelte-ark.json`, `-bits`, `-uisdk`, `-kirana`).

A Kirana Primitives base's type checks are `apps/preview-<app>/test/types/kirana/`:
components never mounted, which hold what a caller's types make of a part (the
combobox typed by its items, a wrong type refused under `@ts-expect-error`, or
`@vue-expect-error` in a Vue template). Angular's templates have no such
comment, so its checks hand each event to a method that takes only the exact
type. Each framework's own checker reads them: `vue-tsc` and `svelte-check`
through the base's tsconfig, `vp check` for Solid's, and the Angular build's
`ngc` through `tsconfig.app.json`.

### Following upstream

`upstream/shadcn.json` records, for every item ported from shadcn/ui (its
components, the examples and the blocks), the upstream commit it was ported
from and the hash of every unit: each upstream file, and each `cn-*` hook's rule
in every style file the registry carries. It also says where each hook went,
read from the comment that names it in a style module (`// cn-field-set` above
`set: css(…)`), and which hooks were dropped and why.

```bash
vp run upstream -- scan [--ref main]     # upstream/report.md: what changed since
vp run upstream -- accept [<item>…]      # stamp items at a commit, once ported
```

The scan lists each changed unit, a changed class list as the utilities it adds
and removes with a draft of the added ones in Kirana's syntax (Kirana's own
Tailwind lowering, a suggestion never written into a source), the items not
stamped, the hooks with no place, and upstream's components and styles not
ported yet. `accept` refuses an item with a hook that has no place: name the hook
in a comment where its values live, or give it a reason under `dropped`. Both
read upstream through git: `--repo <path>` (or `UPSTREAM_REPO`) names a checkout,
and without one a blobless clone is kept in `node_modules/.cache/upstream`.

### What the merge changes

Each habit below comes from a whole-property merge (StyleX's, and `twMerge`'s),
which Kirana's per-entry merge turns into a bug.

| Habit                                                                                                | Why it breaks                                                                                                              | Kirana form                                                                                                  |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| A caller writes a plain value to override a component (`alignSelf: "auto"`, `width: "auto"`)         | StyleX replaced the whole property; Kirana replaces only the base entry, and the component's conditional entries still win | write it under the component's condition, as the original did: `{ '[data-orientation="vertical"]': "auto" }` |
| A control drops its own chrome with plain values (`boxShadow: "none"`)                               | the Input's `aria-invalid` and grouped-item entries survive                                                                | `{ "*": null, base: "none" }` drops every entry                                                              |
| "1px except `:last-child`" for Tailwind's `not-last:`                                                | the `:last-child` entry beats a caller's plain value                                                                       | write the original condition: `{ ":not(:last-child)": "1px" }`                                               |
| A responsive custom property split across parent and child (narrow on the parent, wide on the child) | a component's own default beats what it inherits                                                                           | both values on the element that reads it: `{ base: a, [breakpoint.md]: b }`                                  |
| States restated beside an override ("an sx value replaces the whole property")                       | redundant, and the restated entries tie with the override                                                                  | write only the override                                                                                      |
| A wrapper spreads its props onto a Base UI part or an element (`<form {...props}>`)                  | `sx` rides inside the spread and never compiles                                                                            | take `sx` out and pass it on; the compiler reports it (`sx-on-external-component`)                           |
| `stylex.types.*` for an animatable custom property                                                   | —                                                                                                                          | a registered token: `{ value: "0px", syntax: "<length-percentage>" }`                                        |

For a quick look rather than a diff, open the page with `vp run dev`.

## Static checks

`vp run check` runs Oxfmt, Oxlint with the Kirana rules, and the TypeScript type
check (tsrs) across the workspace, from the `fmt` and `lint` blocks of the
root `vite.config.ts`. The compiler is installed from npm with its native engine,
so nothing needs building first.

The design system's bug classes are compiler diagnostics, not a script:

| Bug class                                       | Kirana diagnostic                                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| markers read but never applied, or the reverse  | `relation-without-anchor` (error), `relation-unused` (warning)                                          |
| a relationship query on the wrong element       | `relation-placement` (error), within one JSX tree                                                       |
| breakpoints outranking variants beside them     | the ladder: state conditions beat at-rules                                                              |
| an unlayered custom-property default            | nothing to check: every rule is layered                                                                 |
| `sx` in a file that never imports the compiler  | nothing to check: `sx` compiles in any module                                                           |
| a variable default reading a library's variable | nothing the compiler can see: assign the value on the element that owns it (`porting-from-tailwind.md`) |

The lint plugin (`@kirana-style/eslint-plugin`, loaded by Oxlint in `vp run check`)
catches the classes the compiler cannot, because they are about how source is
written rather than what it compiles to:

| Bug class                                                                | Rule                               |
| ------------------------------------------------------------------------ | ---------------------------------- |
| a plain override losing to a component's `[data-*]` entry (StyleX habit) | `kirana/override-keeps-conditions` |
| a forwarded `sx` that is not last, so callers cannot override            | `kirana/sx-last` (autofix)         |
| `className` given to a component that reads `sx`                         | `kirana/no-classname-on-sx`        |
| `className` or `style` beside `{...styleProps()}`                        | `kirana/no-conflicting-props`      |
| a styles-object key or recipe option nothing applies                     | `kirana/no-unused`                 |
| every compiler diagnostic, so lint alone fails on what the build would   | `kirana/diagnostics`               |

The rules read the compiler, which comes with its native engine from npm. A tool
run inside `registry/` reads `registry/kirana.config.ts`, which spreads the same
`registryConfig` the apps spread, so it sees the exclusive pairs too. For the same
answers while editing, install the Kirana extension (VS Code Marketplace or Open
VSX, `kirana-style.kirana`), which runs this project's own `kirana-style lsp`.

### Compiler warnings

`vp run dev` and `vp run build` print each warning once, as
`file:line:column`. Warnings never change the output; they point at styles whose
result depends on something the author did not state:

| Warning                  | Means                                                                                                                       | Do                                                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `ambiguous-precedence`   | two entries for one property, with different values, tie on the ladder and can match together; text order decides           | nest the one that should win inside the other; when the library never sets both (`data-open` / `data-closed`), declare the pair (below) |
| `mixed-logical-physical` | a logical and a physical longhand of one side are both set and the result can mislead: same breadth, or a later write loses | use one family, or write the narrower one last (`padding`, then `paddingInlineEnd`)                                                     |
| `unsplittable-shorthand` | a shorthand whose value cannot be split per side stays whole                                                                | only a problem if a later style removes one side; write the longhands then                                                              |
| `unresolved-import`      | an import did not resolve, so everything behind it compiled as a runtime value                                              | `vp install`, or fix the specifier or tsconfig `paths`                                                                                  |

Pairs the compiler can prove never match together (`[data-size="sm"]` /
`[data-size="lg"]`, `X` / `:not(X)`, `:last-child` / `:nth-last-child(2)`),
pairs that set the same value, and pairs resolved by nesting do not warn.
Attributes a library never sets together are declared once in
`registry/core/kirana.ts` (`conditions.exclusive`, and `exclusiveAcross` for one
vocabulary per base), which every app spreads into its `kirana.config.ts`; add a
group there when a component reads a new pair. Check the Tailwind original before picking a winner: its compound variants
(`data-ending-style:data-swiping:`) say which state was meant to win, where the
tie-break can silently pick the other one. Any change made to silence a
warning still goes through the conformance run.

To hide or promote a warning project-wide, re-level it in the app's
`kirana.config.ts` (errors cannot be re-levelled):

```ts
export default defineConfig({
  conditions: registryConfig.conditions, // from "@workspace/registry/core/kirana.ts"
  layers: { before: ["reset", "base", "typeset"] },
  diagnostics: { "ambiguous-precedence": "off" }, // "off" | "info" | "warning" | "error"
})
```

`kirana({ reportInfo: true })` in the Vite config also prints `info`
diagnostics. The same keys work as `kirana({ config: { diagnostics: … } })`.

When a new silent bug class turns up, it becomes a diagnostic in the compiler
with a fixture, never an ad-hoc script: open an issue on
[kirana](https://github.com/kirana-style/kirana) with a reproduction (the
diagnostic catalogue is in its `spec/10-compiler-architecture.md`).

Oxlint's `array-callback-return` reads `forEach` too: its callback returns nothing, so it
is `(off) => {` with the call in braces, never `(off) => off()`. Biome's recommended rules
refuse the short form, and so would the check of a project on Biome that installs the
component.

Oxlint treats `no-shadow` and `prefer-for-of` as errors. Shadowing bites harder
here than usual: a local `theme` or `spacing` state hides the design token of the
same name for the rest of the function. Name the inner binding for what it holds
(`themeMode`, `child`, `option`, `rows`).

## What an installed file holds

A source in `registry/` is commented for whoever maintains it: what the original wrote, why a
workaround stands, which headless library does what. A project that installs the file is another
reader, so the builder ships each file without those comments
(`packages/builder/src/comments.ts`). What stays:

| Kept                                                     | Example                                                              |
| -------------------------------------------------------- | -------------------------------------------------------------------- |
| A tool's directive                                       | `// eslint-disable-next-line`, `@ts-expect-error`, `/* @__PURE__ */` |
| A doc comment on an export that speaks of the code alone | `/** The button's sizes. */`                                         |

A doc comment is dropped too when it names a tracker's code, the original it was ported from, the
site or its tools, a Tailwind utility, or a headless library. So write the comment a project's
owner should read as a doc comment on the export, in words about the code, and everything else
as an ordinary comment.

The builder holds the result to the source: both are transpiled and must come out the same, or
the build fails and names the file. The docs' code panels and both installers get the same text.

### The project's linter

An installed file passes the ESLint configuration its skeleton comes with, so a source is written
as that configuration's recommended rules ask:

| Rule                                 | Write                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| `svelte/no-useless-mustaches`        | A space as a space, never `{" "}`; a newline through a constant                       |
| `svelte/prefer-svelte-reactivity`    | No `Date`, `Set` or `Map` changed in place: a timestamp, a list                       |
| `svelte/no-useless-children-snippet` | A component's content as its children, not a `children` snippet                       |
| `@typescript-eslint/no-unused-vars`  | A prop taken out of the rest and not read is renamed with `_` (`children: _children`) |
| `vue/no-deprecated-filter`           | No union type in a template's binding: the cast in a function of the script           |
| `no-useless-assignment`              | No first value that every path replaces                                               |
| `solid/no-innerhtml`                 | A directive on the line, with the reason, where the markup is the library's own       |

A part that takes `class` out of its rest passes it on as `sx`; taken out and dropped, a
caller's styles are lost and the linter says only that a name is unused.

To lint every item of a base as a project does, keep an audited install and run its script:
`KEEP=1 bun scripts/install-smoke.ts --audit --all <combination>@<skeleton>--none--eslint`, then
`bun run format` and `bun run lint` in the folder it names.

### The project's TypeScript

A project may turn on `exactOptionalPropertyTypes`, under which `name?: T` refuses an explicit
`undefined`, and a part that passes its own optional prop on (`class={props.class}`, `string |
undefined`) does not compile. So an optional property in the registry's types is written
`name?: T | undefined`, a function or conditional type wrapped (`(() => void) | undefined`), and
one side of an either-or `?: undefined` rather than `?: never`. Without the option the two are the
same type. Vue reads a `defineProps` type for its runtime props: `undefined` beside `Boolean`
leaves a boolean prop's default `false`, and elsewhere only the development-time type check is
skipped. A `defineModel<T>()` without a default is written `defineModel<T | undefined>()`.

Every type check here runs with the option on (`vp run check`, each Vue base's `vue-tsc`, each
Svelte base's `svelte-check`, Angular's `ngc`), so the items compile with it. Most libraries type
their optional props without `| undefined`, though they read an `undefined` one as left out: a
value that may be `undefined` goes to one only when it is set, never through a cast:
`{...(x === undefined ? {} : { x })}`.

### The design system files

The design system item, `kirana`, is written for the project, not copied from `registry/core/`
(`packages/builder/src/design-system.ts`). A project installed for one design gets:

| File               | What it holds                                                                     |
| ------------------ | --------------------------------------------------------------------------------- |
| `kirana.ts`        | Its base's state vocabularies and the exclusive pairs its installed code can meet |
| `config.ts`        | Only the constants and types its installed files import                           |
| `base-colors.ts` … | One module per colour axis, its value's colours written in; no palette module     |
| no `states.ts`     | A flattened style module reads no state module                                    |

Markup that writes a state through `when()` (a sidebar block's separator) is written with its
base's selectors when the registry is built; markup that reads `states.ts` any other way fails
the build, and so does an installed import from `config.ts` that cannot be written out (a
function). Only `ui init --all-designs` installs the whole `kirana.ts` and `states.ts`, because
its style modules travel as written, with every base's keys.

The export for shadcn/ui's CLI (`/r/shadcn/<combination>/`) holds the same files as
`kirana-style ui` installs without a preset. It is not the site's: the builder writes it into
`apps/shadcn-export/public/r/shadcn`, the files of the `ui-shadcn` Worker, which a route of
`ui.kirana.style/r/shadcn/*` puts in front of the site's Worker for those paths, so its files
count against that Worker's 20,000 static files a version (`shadcn.files` in `budgets.json`) and
not the site's. It has no code: `cf deploy public` uploads the folder, its `_headers` with it,
before the site deploys (`.github/workflows/site.yml`, which then checks both addresses). The
site's other addresses, a pull request's preview among them, send `/r/shadcn/` to the site's
(`apps/site/public/_redirects`), and the dev server reads the same folder. Each combination is one base and one style, so its
`kirana.ts` and `config.ts` are that base's; each colour module has every value's colours written
in, since shadcn/ui's CLI has no preset and the design's colours are chosen at run time by the
attribute on `<html>`. The builder fails if an exported file imports from `config.ts` a name the
written `config.ts` leaves out.

### Style modules

A style module is flattened to the project's style and base, its exported constants included: an
exported object whose members are conditions, one per base (`OPEN` in `collapsible.styles.ts`),
keeps only the member of the project's base (on Kirana Primitives, Base UI's). So markup names
its own base's member (`OPEN.ark` on Ark UI, `OPEN.uisdk` on ui-sdk), never another base's: that
member is gone once installed. A part, example, block or demo imports only its own base's headless
library. One exception: React Aria's Drawer is Base UI's, as in shadcn/ui's React Aria copy.

A handle written for one headless library's markup is named for it (`contentArk`, `listAria`,
`groupKirana`, `contentInnerBase`) and is installed only on a base whose files read it
(`packages/builder/src/handles.ts`). Several bases may read one (Reka UI's and Bits UI's
collapsible parts read `trace.contentArk`), so the builder looks at what the files one framework
installs on the base read, not at the name: an item's builds are keyed by base, and a framework
whose module differs has a key of its own (`vue/kirana`), which its projects take first. Every
other handle is installed on every base. So a part reads such a handle by its export and name (`combobox.contentArk`), and a
new handle for one library's markup ends in that library's name: named otherwise, every base
installs it.

A relation is installed only where something can read it (`packages/builder/src/relations.ts`).
Flattening can leave a relation's reads out: a handle for another base's markup
(`slider.thumbAria`), or an entry under another style (Mira's reads of `nativeSelectScope`). The
builder then leaves out its anchors, and its declaration when nothing else names it. It looks at
every file any item installs on the base, on every framework the base has, not at what one project
holds, so a relation another item reads stays anchored. Reads count in handles, in exported
constants, in style objects other modules spread, and in markup that names the relation. The build
fails if a flattened module imports a name another flattened module no longer exports.

`kirana-style ui add` compiles what it installs and passes the compiler's notes on to the reader,
so a style module is written to raise none of its own:

| Note                     | Write                                                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `relation-unused`        | `relation(name, { optional: true })` when the reader is code the project may never install: the caller's content (`toggleScope`), a page or a block (`sidebarWrapper`)             |
| `select-state-on-parent` | The parent's state said of the child, inside the target: a field holding a FieldContent is the child's `:is(:has(~ [data-slot="field-content"]), [data-slot="field-content"] ~ *)` |

The infos still printed are notes on the intended use of an API: `dynamic-variant` on a recipe
called with a prop, `dynamic-bridged` on a prop written into a token, `token-namespace-shared` on
the radius group.

### Icons

Every framework's markup writes each icon as the placeholder with every library's name on it
(`<IconPlaceholder lucide=… tabler=… hugeicons=… phosphor=… remixicon=… />`, on Angular
`<svg iconPlaceholder …>`), and `kirana-style ui` replaces it with the design's library: its own
package where the library has one for the framework, otherwise that one library's SVG written
inline. A placeholder never takes its names at run time: no spread, no `v-bind` object, no
`h(IconPlaceholder, …)`, no bound Angular names. The installed file imports the icon by the name
the placeholder gives, so nothing else in the file has that name: a component that draws an icon
for a chart's config is `TrendingUpGlyph`, never `TrendingUpIcon`, Lucide's own
(`packages/builder/src/icon-names.test.ts` holds it).

| Where                                        | Write                                                    |
| -------------------------------------------- | -------------------------------------------------------- |
| Data chooses the icon                        | A placeholder per icon, picked by the data's Lucide name |
| A component's config takes an icon (a chart) | A component that draws it; on Angular an `<ng-template>` |

This holds wherever a placeholder is written: a part, a block, a chart, an example, a demo, an
example's own component. The placeholder is picked with the framework's own branch: a `v-if` chain
in Vue, `Switch` and `Match` in Solid, `{#if}` in Svelte, `@switch` in Angular; in React the data
may hold the placeholder itself.

The builder resolves every file with Kirana's resolver for every library and fails on a
placeholder it cannot resolve. A file whose placeholders all resolve does not depend on the
`icon-placeholder` item, so a project gets no icon data and no other library's package.

### The Kirana an item needs

`kirana-style ui` stops before it writes an item whose `kirana` range starts at a later release than
the project's. So the range starts at the oldest release that compiles the registry's files, and
taking a new Kirana here does not move it (`OLDEST_KIRANA` in `packages/builder/src/kirana-range.ts`).

`vp run registry:oldest` compiles every item as `ui add` installs it, on every framework and base,
with that release from npm; CI runs it beside the same check on this repository's own. When it
fails, a file uses something newer. Either write the file so that the oldest release compiles it, or
raise `OLDEST_KIRANA`, knowing that every project behind the new one must update Kirana before its
next `ui add`.

### The audit

`scripts/install-audit.ts` reads a project after it is installed, in the install test
(`vp run install`), and fails it on any of these:

| Rule                  | What it finds                                                                        |
| --------------------- | ------------------------------------------------------------------------------------ |
| `comments`            | A comment of the kinds above                                                         |
| `tooling`             | Another linter's configuration, a script calling another tool, a misplaced workspace |
| `choices`             | Another package manager's file, another framework's runtime, a choice not recorded   |
| `icons`               | An unresolved placeholder, icon data, a missing icon package                         |
| `base`                | Another headless library's import                                                    |
| `states`, `framework` | Another library's state keys, a list of every framework or base                      |
| `unused`, `leftover`  | A file nothing imports, something the template carried for the installer             |

`choices` also reads every README: a command in another runner's spelling is a finding, and so
is a `{run}` or `{exec}` that `init` left unwritten. `handles` is a handle named for a library
that no installed file names.

`bun scripts/install-smoke.ts --audit --all --icons hugeicons <combination>` installs one project
with every item, reads it and builds nothing.

### Get Code's whole matrix

`bun scripts/install-matrix.ts --list` lists what Get Code offers as install entries: every
skeleton the site packs, each with a base, a style and an icon library turned in order so every
value meets every framework, every icon library on one skeleton per framework, npm, pnpm and
Yarn on a single app and on a Turborepo, and Yarn on a Turborepo once more per other framework
(Angular on both its templates).

| Command                                           | What it does                                                     |
| ------------------------------------------------- | ---------------------------------------------------------------- |
| `bun scripts/install-smoke.ts --matrix`           | Installs them, each with the line Get Code writes for its runner |
| `… --filter <globs>`, `--shard i/n`               | A part of the list                                               |
| `… --matrix --group <template>`                   | The matrix's entries of one template                             |
| `… --summary <file>`                              | Writes each outcome and lets every entry run to its end          |
| `… --audit`                                       | Reads each project, builds nothing                               |
| `bun scripts/install-matrix.ts --summary <files>` | A table per option value, and any two values giving one project  |

A skeleton is packed once for npm and Bun and once for pnpm, whose archive alone has
`pnpm-workspace.yaml`. A Turborepo's README names the root scripts and the line that adds a
component as `{run} dev` and `{exec} kirana-style ui add button`, which `init` writes in the
commands of the package manager that starts the project. Every skeleton Get Code offers Yarn on has a Yarn archive (`<id>.yarn.tgz`), whose
`.yarnrc.yml` sets `nodeLinker: node-modules`. Kirana reads Yarn's default, Plug'n'Play, but the
skeletons' other tools mostly do not: Next.js's Turbopack does not support it, Oxlint loads no JS
plugin from it, Vite warns that it is discouraged, and Astro, Analog, Nuxt and SvelteKit each miss
a package or a file that hoisting provides. So every Yarn archive keeps the setting. Yarn
also holds a release back for its first days (`npmMinimalAgeGate`), which would fail every Yarn
entry on the days after a Kirana release: the install check lets Kirana's own packages past it
(`YARN_NPM_PREAPPROVED_PACKAGES`), and a reader starting a project on those days sets the same. The audit's `choices`
rule reports a Yarn project without the setting, and Yarn's files in a project another runner
started. A workspace app's `tsconfig` sets no `outDir` without a `rootDir`, or TypeScript takes the
app as the root and refuses the components' package. Get Code offers a runner for a skeleton through `runnersFor`
(`packages/create/src/choices.ts`): `vp` alone on Vite+, and no Deno on a Turborepo. The `install matrix` workflow runs the whole list weekly, with builds, one
job per template, named for it (`install (Vue · Nuxt, 6 entries)`; `install-matrix.ts --groups`,
`install-smoke.ts --group <template>`); it is not a required check. Its summary opens with what
failed and why: the cause where the check knows it by name (a package manager holding a new
release back, which passes by itself once the release is older; the network, which the check
answers itself by installing the entry once more), else the last line of the failed command that reads as an error (`reasonOf`).

## Tasks and their cache

Every command in the README's table is a task in the root `vite.config.ts`, run by
`vp run`, which caches it: when nothing a task reads has changed, it replays the
task's output and restores the files it wrote. `vp run prepush` runs the lot, side
by side where nothing orders them (four at a time); the pre-push hook and CI run the
same tasks, but for the browser tests, which CI alone runs (a job per engine and
framework, for the frameworks a change touches): run `vp run browser:<framework>`
for the one you changed.

| Task                                        | What makes it run again                                                               |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| `build:<app>`                               | A file that app's build read, as Vite+ records them, or the lockfile                  |
| `check`, `content`, `registry`, `templates` | Any source in the workspace: they read most of it                                     |
| `styles`, `test`                            | A source under the folders they read (`sourcesIn`), the lockfile or the root's config |
| `licenses`                                  | The lockfile                                                                          |
| `budgets`, `install`                        | Always run                                                                            |

`vp run build` empties the site's Build Output first (`clean:site`:
`apps/site/.cloudflare/output`, which `cf deploy --prebuilt` uploads), so a build restored
from the task cache lands in an empty folder, never beside another build's chunks; then the
site, then the
previews side by side (a framework each, Solid 2's app and the primitives' demos among them), each writing its own `preview/<framework>/` into the Worker's static files (`v1/workers/default/assets` there; `packages/vite-config/site-output.js` names the folder for every script and task). The
site's task runs after `content` and reads what it generated, so a change to the
registry or the docs rebuilds the site only when the generated content differs. Its
last step, `scripts/trim-worker.ts`, takes out of the Worker what only the prerender
read: every docs page's document, a module that throws in its place (the Worker never
draws a docs page, each being a static file), and the fonts and stylesheets no module
names, emptied rather than removed. The build and the trim are one command
(`scripts/site-build.ts build`), so the task cache keeps them as one entry: joined with
`&&`, Vite+ caches each command apart, and a hit of the trim alone after a build that
missed put back the earlier build's pages. It fails when a document is reached from anywhere but the documents' module.
`worker.size` in `budgets.json` holds the result (Cloudflare allows a Worker 64 MiB).
`build` itself then runs `scripts/redirects.ts`, never cached: the React preview
leaves out a page byte for byte the same as another base's and lists a rewrite for
it (`apps/preview-react/dist/rewrites`), which joins the site's `_redirects` as its
first section, after both builds, either of which may have replayed. First, because
Cloudflare counts every rule after the first one with a splat as dynamic: the site's
own rules are splats, and after them each rewrite would count against the 100 dynamic
rules a file may hold. It fails on a rewrite to a page the build has not written, or
on more rules than Cloudflare takes, counted its way (2,000 static, 100 dynamic).

Two things to know when changing a task:

- **A traced task records what every program it starts reads**, Bun's included
  (`bun run` reading `package.json`, a script run with `bun`). A task that reads
  most of the workspace names it instead (`SOURCES`, `sourcesIn`), for the reasons
  written over `SOURCES` in `vite.config.ts`: tracing made a native binary fail to
  start under `vp check`, and could miss reads of workspace packages.
- **A task given to the cache must not rewrite what it reads** (a `--fix`, a `fmt`):
  the cache then restores the rewritten files over your edits.

When a task runs and you expected a replay, or the reverse:

```bash
vp run --dry-run prepush   # each command, and whether it would hit, without running
vp run -v build            # every change behind each miss
vp run --last-details      # the last run's summary again
```

In CI, every job restores the cache `main` last saved (other branches only
restore), so a pull request rebuilds only what it changed. The build job hands the
registry it built to four install jobs, which install
`scripts/install-smoke.ts`'s list side by side (`--shard <i>/4`). `vp run check`
(Oxfmt, Oxlint with the Kirana rules, the type check through tsrs) runs whole in
one job: it takes under a minute.

### Looking into a build or a cache miss

Vite DevTools is installed and off. `KIRANA_UI_DEVTOOLS=1` turns it on for one command, in any
app that uses the shared config:

```bash
cd apps/site && KIRANA_UI_DEVTOOLS=1 vp dev
```

Open `/__devtools/` on the dev server and enter the code the terminal prints. It shows how each
plugin transforms a module, the `vp run` task graph with the reason a task missed its cache, and,
after a build run with the flag, the build's chunks and duplicated packages. The site's dev
stylesheet carries its source map then, so the browser's Styles pane names the file and line of the
key behind each rule (`color` in `button.styles.ts`). Never set the flag in
CI or for a deploy: it writes its own files into the build, which the budgets and the Worker's
file limit count.

## Browser tests

`vp run browser` runs each preview app's tests (`apps/preview-react`, `-vue`,
`-svelte`, `-solid`, `-solid2`, `-angular`, their `test/` folders) in a real browser: Vitest's
browser mode through Vite+'s Playwright provider, each app's project compiled with that
app's own plugins, so the registry's components compile with Kirana as on the
site. They hold what neither types nor JSDOM can:

| Test                      | What it holds                                                                                                                                                                                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `examples.<base>.test.*`  | Every `-example` page, chat demo and helper demo of a base mounts without an error, and every trigger on it can be pressed: no error, no form submitted; a file per base (`examples.ts` holds the test), so a base's page and its memory are let go before the next |
| `triggers-in-form.test.*` | A trigger inside a form, as its own button and through `asChild`, never submits it; on Angular, on a plain `<button>` and on the registry's Button, and a popup's close button neither                                                                              |
| `popups.test.ts`          | Angular's: a drawer opens on its edge, a context menu at the pointer, and an item that starts checked draws its mark, on every base                                                                                                                                 |
| `chart-entrance.test.tsx` | Chart's entrance grows through its 1.5 s; a canary fails once TanStack Charts keeps an entrance through a repaint, when `ChartContainer`'s remount can go                                                                                                           |

The first catches what a port from Radix carries: Base UI's label parts
(`DropdownMenuLabel`, `SelectLabel` …) throw when their menu opens unless they sit
in their group. The second holds every trigger part to `type="button"`, the Ark UI
and Reka UI tooltip triggers among them.

The engines are `BROWSERS` (`chromium` unless it says otherwise). The pre-push
hook runs none of these tests. `vp run browser:<framework>` runs one app's
(`browser:vue`), and CI runs one job per engine and framework, Chromium, Firefox
and WebKit, for the frameworks the change needs: `scripts/ci-changes.sh` picks
those whose bases, helpers or preview app it touches, none for the docs alone,
and every one for anything shared or on a push to `main`. The longest runs are split
(`matrix` in `scripts/ci-changes.sh`): React's, Vue's, Svelte's and Angular's in WebKit, and
Vue's and Svelte's in Firefox. Their example pages run by base, each job loading its bases' own
`examples.<base>.` files, and every other test file runs in one more job (`rest`);
`scripts/ci-changes.test.ts` fails on a test file no job runs. CI runs each through `scripts/ci-browser.sh`: when an
engine's page crashes (Vitest ends with `VITEST_BROWSER_CONNECTION_CLOSED`, and
its usual reporter has named no test by then), the tests run a second time with
each test named as it finishes, and the engine's own last lines are printed, so
the run says which test the page was on. A test that fails is never run again. Firefox keeps to one import map per page (`FIREFOX_PREFS` in
`packages/vite-config/browser.js`). Vitest turns on Firefox's multiple import maps and its
orchestrator page appends one to probe them; Firefox then clears the page's module
preloads, and when one of those modules is already linked it stops its content process
on a release assertion. Vitest reports that as a page out of memory, with memory to spare
(the kernel's log the script prints names the segfault). A first
run needs the engines: `bunx playwright install chromium firefox webkit`. Writing
a test:

- Mount through the app's `test/page.*` (`mountItem`), which mounts as the preview
  page does and collects every error and form submission (`watchPage` in
  `@workspace/vite-config/browser-page`); `pressTriggers` presses what a reader
  could.
- `mountItem` loads the page's font before it mounts, so a test reads the item as
  a reader whose page has its font sees it; a test about a font arriving late
  changes the font itself.
- Kirana's development stylesheet grows as each module compiles. `mountItem` waits
  until it holds the rules of every module loaded so far (`waitForStyles` from
  `@kirana-style/vite/client`) before it mounts; a test that loads more first waits
  for it too, or polls for the style it reads (`expect.poll`).
- A dependency the tests load late is bundled again mid-run, with a second copy
  of React or Svelte: each app's config names every example as a scan entry
  (`browserDeps`).
- A component written for an Angular test lives in `apps/preview-angular/test/`, which
  `tsconfig.test.json` puts in the program Angular compiles. Under Vitest Analog's plugin
  leaves components and the installed packages to Angular's runtime compiler unless told
  otherwise; the app's `vite.config.ts` compiles both ahead of time (`jit: false`, and
  Angular's linker on what Vite optimizes), as its build does, so a component Angular could not
  compile fails its test. The whole program compiles once, some 25 seconds before the first
  test (close to a minute on CI's runners), and nothing else in that process answers meanwhile,
  so `vp run browser` runs Angular's tests (`vp run browser:angular`, about four minutes) in a
  process of their own, ahead of the other apps'. That compile runs as the server starts, before
  Vitest opens a page (`compileBeforePages` in the app's config): Analog would otherwise start it
  when the first page asks for a file, and a page that cannot connect within 60 seconds gives up.
  The hook runs after every other plugin's (`order: "post"`): a module transformed before Kirana's
  plugin has set the server up is served without the stylesheet's updates.

## Performance

Kirana's output is atomic and deduplicated, so CSS size plateaus as the codebase
grows. The things that actually cost bytes here:

| Lever                          | Effect                                                                                                                                                                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Constants over variable tokens | Constants are inlined and emit nothing. A variable token emits one custom property when a compiled style references it                                                                                                                            |
| Every style compiled in        | Each style's overrides are in the stylesheet for every component a page draws, so choosing one writes no CSS; a style adds about 0.6 KB gzip to Button, Dialog, Select, Dropdown Menu and `login-01` together. Keep each override to what differs |
| Shorthands                     | A single-component box shorthand is one rule (`padding: space[4]`); a multi-component one expands (`border: "1px solid …"` is 12 atoms). Prefer `borderWidth`/`borderStyle`/`borderColor` with one value each                                     |
| Dynamic values                 | `css({ width: \`${n}%\` })` bridges through one custom property; a fixed set of values belongs in a lookup table                                                                                                                                  |

[kirana-lab](https://github.com/kirana-style/kirana-lab) measures build time and
the client CSS and JavaScript sizes of its copies of the apps the registry was
ported from against their StyleX and Tailwind baselines for every Kirana release,
and publishes the results as releases of its own.

**Budgets.** `vp run budgets` (`scripts/budgets.ts`, in `prepush` and CI) measures the built
site against `budgets.json`: each page's JavaScript and stylesheets, gzip at level 9, as its
prerendered HTML loads and preloads them (home, a docs page, `/create`, `/blocks`, `/charts`, `/colors`, `/typeset`, a React preview page),
Kirana's compiled stylesheet for the site, the React and Vue previews' own, each other preview frame's first load, and the registry's files against the Worker's
static file limits. Each entry says why it has its budget; `measured` is the last build's value,
written with `bun scripts/budgets.ts --write`. A budget changes only in the pull request that
explains why. It also fails on any stylesheet the Worker serves, the site's or a preview's, that
holds `--lightningcss-light/dark` switches, as CI's "Colours survive the build" does: a minifier
aiming below Kirana's browser floor lowers `light-dark()` into them, so every app sets
`build.cssTarget` to that floor. What keeps a page under its budget:

- Code that only some readers need loads on demand: the search dialog and cmdk on first open, the
  home page's chart card in its own chunk.
- The registry's `core/` and its top-level modules (`blocks.ts`, `charts.ts`) declare no side
  effects: `sideEffects` in `registry/package.json` lists every other folder. A module a page
  imports but never reads from is dropped. One such module is `core/states.ts`, whose keys the
  compiler has already written into class names; without the declaration, its property reads and
  every state vocabulary it names would stay in the page. The other folders keep the bundler's
  default on purpose. With `styles/` or `bases/` declared free too, a component's parts would no
  longer share one chunk: Rolldown would split each part (`Card`, `CardTitle` …) into a chunk of
  its own, some 400 to 500 more static files for each of Vue and Svelte, for no lighter page.
- The docs' manifest (`content.gen.ts`) loads on docs pages and when search opens. A link
  elsewhere to a URL a component's variants share reads `links.gen.ts`, which lists each one's
  variants in under 1 KB gzip.
- A logo imported with `?url` is a file an `<img>` fetches, never text inlined in a chunk.

Runtime cost is the 1 kB private runtime merging class strings where something
is only known at render time — a prop's `sx`, a spread `className`, a bridged
value. A static `sx` with nothing else to merge compiles to a constant
`className`.

## What a page says of itself

Every page of the site gives its title, its description, its one address and the card a link to it
shows: a route's `head` is `pageHead({ title, description, path, card })`
(`apps/site/src/lib/page-head.ts`), and a layout over several pages (`/blocks`, `/charts`) holds the
stylesheet alone. The address is `SITE` in `packages/create/src/site.ts`, the one place it is written.

- **`/sitemap.xml`** lists the pages the build wrote (`scripts/sitemap.ts`, the end of `vp run build`).
  A page with no canonical link, or with another's address in it, fails the build there, and so does
  a docs page that is not a file.
- **Every page is a file.** Cloudflare's free plan gives a Worker 10 ms of processing per request, and
  drawing a docs page takes more: a few readers at once and some get its error 1102. The site's build
  writes them all (`docsPages` in `apps/site/vite.config.ts`), one per framework and base, and the
  Worker answers only a shared address's redirect and an address that is not there, which is why its
  deployed code can leave the documents out (`scripts/trim-worker.ts`). A new kind of page is written
  at build too; `static.files` in `budgets.json` says what room is left.
- **The share cards** (`og:image`) are `apps/site/public/share/<section>.jpg`, drawn by
  `bun scripts/share-cards.ts` with the Chrome installed here and committed: run it when a section's
  words or the look change.
- **What is not a page** (the previews, the registry's files) and every address but the site's own say
  `noindex` in `apps/site/public/_headers`, which also holds the security headers: who may frame a
  page, and that a file is what its type says.

## Keeping this true

```mermaid
flowchart TD
    A["You changed something"] --> B{"What kind?"}
    B -->|"new token, state, relation, style module"| C["catalogue.md"]
    B -->|"a silent bug class"| H["an issue on kirana:<br/>a compiler diagnostic"]
    B -->|"new porting rule or pitfall"| D["porting-from-tailwind.md"]
    B -->|"a structural decision"| E["architecture.md — say what it replaces"]
    B -->|"anything an agent must not get wrong"| F["your agent's instructions<br/>(kept out of the repository)"]
    B -->|"compiler behaviour"| K["an issue on kirana"]
    C & D & E & F & H & K --> G["README.md if the surface changed"]
```

Nothing here is settled. If you find a better organisation, take it — and update
these documents in the same change so the next person inherits the better one.

## The primitives' pages

`/docs/primitives` and `/docs/ai` document Kirana Primitives
([kirana-style/primitives](https://github.com/kirana-style/primitives)), which the site installs
from npm, pinned (`@kirana-ui/*` in `apps/site/package.json`).

- **A page per component is generated, not written**: `apps/site/scripts/generate-primitives.ts`
  runs before the content is read and writes `content/docs/primitives/components/*.md`, their
  index and `primitives/frameworks.md` (none committed). The reference comes from each installed
  adapter's `llms.txt` (`scripts/primitives-data.ts`), so a page says what the pinned version
  does.
- **The examples are the library's own tested code**: `apps/site/primitives/anatomy.json` holds
  each component as its conformance fixtures write it on every framework, cut out by
  `bun apps/site/scripts/primitives-anatomy.ts <a checkout of kirana-style/primitives>`, without the id a
  fixture gives its component (only its tests read it). Run it again, at the same version, when
  the `@kirana-ui/*` version moves.
- **The anatomy is the library's data, not drawn by hand**: the generator reads each component's
  "Anatomy" from the reference (where each part goes, which is a wrapper that may be left out,
  which is written once for each entry) and marks the parts that draw no element (`::anatomy`).
  An example can be chosen by the id the fixtures give it (`PREFER` in `primitives-anatomy.ts`)
  where the first one found shows the component poorly.
- **The reference is tables, a part at a time**: under each part's name, the element it draws,
  its own props through `::props` (the root's props under the root, what every positioner takes
  under a positioner, with that component's defaults), then its attributes and CSS variables.
- **The hand-written pages say what the pinned version does**: the guides and the AI pages are
  checked against the installed packages' `llms.txt` and types when the version moves, and
  `from-base-ui.md` against the pinned Base UI's types.
- **These pages have their own chrome**: the docs sections `primitives`,
  `primitives-components` and `ai` are a tab group of their own (`TAB_GROUPS` in
  `apps/site/src/components/docs-config.tsx`), with a "Headless" badge and three tabs (Primitives, Components, AI); the header
  reaches them through its Headless menu.
- **Each component has a live demo, raw and styled three ways** (`apps/preview-primitives`, built
  into the site's static files at `/preview/primitives/`): one piece of markup
  (`src/demos/<slug>/demo.tsx`) that takes its styles as `s`, with a CSS module, a list of
  Tailwind classes and Kirana handles beside it, each compiled for real (Tailwind 4 and Kirana
  run in that app only). A page loads one styling's stylesheet and no other, so Raw is the
  browser's own. `apps/preview-primitives/DEMOS.md` is how one is written. The page shows it
  in one block (`::start:primitive-demo`): the frame, a framework and a styling to choose, and
  the code, which is generated from the same four files (`apps/site/scripts/primitives-demos.ts`),
  so what a reader copies is what the frame draws. The styled demo is React's; another
  framework's code in that block is the library's own tested example of the component. The
  three stylings are held to the same computed styles and boxes, element for element, also with
  the site's theme set against the system's, and a demo is held still: nothing above a popup
  moves when it opens. `vp run primitives:demos`
  builds the preview and checks both in a real browser (`scripts/primitives-demo-checks.ts`);
  CI runs it when the demos' app changes.
- **A demo stands on a pane in front of a field.** The card's frame is transparent over a field
  in the component's colourway (taken in turn by its place among the components, `place` and
  `wayAt`, so neighbouring pages never share one), and the preview page puts the demo on one
  white pane with a rim of glass (`apps/preview-primitives/src/frame.css`, which no styling's
  code includes); opened on its own, the page has a quiet ground and the pane a hairline.
- **The anatomy has a picture and a structure.** The picture is the demo itself, opened, with a
  named line to each part (`?view=anatomy`), read from the elements the component draws (the
  library's parts only, never a component of the demo's own), each outline concentric with its
  part; the
  structure is an outline (a row a part, indented under the part it is written in) the generator
  reads from the custom-element example. Both name
  the parts they do not show.
- **A component's one-line description** is in `generate-primitives.ts` (`DESCRIPTIONS`); a new
  component without one fails the generation.
- The guides (`content/docs/primitives/*.md`) and the AI pages (`content/docs/ai/`) are written by
  hand: they state only what the release does, so check a claim against the package before
  writing it.
