# Writing a demo

A demo is one component of `@kirana-ui/react`, drawn raw and styled three ways from **one** piece
of markup: a small, real piece of interface, standing on a white pane in front of a field of
colour. It lives in `src/demos/<slug>/` (the component's name in kebab case) as four files.
`src/demos/select/` and `src/demos/dialog/` are the models: read all four of their files before
writing one.

| File                | What it is                                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `demo.tsx`          | The markup. `export default function Demo({ s })`, where `s` gives each styled element its props: `<Dialog.Trigger {...s.trigger}>`. Type `s` as `Styles<"trigger" \| "popup" \| …>` with every name the demo uses. |
| `styles.module.css` | CSS Modules: one class per name in `s`.                                                                                                                                                                             |
| `tailwind.ts`       | Tailwind 4: `export default { trigger: "…", popup: "…" }`, one class list per name.                                                                                                                                 |
| `kirana.ts`         | Kirana: `export default { trigger: css({…}), … }`, one handle per name.                                                                                                                                             |

## Rules

- **The three stylings must look the same**, value for value: write the CSS first, then say the
  same thing in Tailwind and in Kirana. Every name in `s` exists in all three files.
- **A beginner reads this.** Keep the demo small and real: a dialog that edits a name, a select of
  fruits. No lorem ipsum, no nested copies of the same component, no test ids. State the demo
  needs is its own (`useState`). It must work when pressed, typed in and tabbed through.
- **Use the component as its reference says.** The parts, props and the attributes each part
  writes are in `node_modules/@kirana-ui/react/llms.txt` (from the repository root:
  `apps/site/node_modules/@kirana-ui/react/llms.txt`), and a whole tested example of each is in
  `apps/site/primitives/anatomy.json` (key: the slug, then `react`). Import from the component's
  own entry: `@kirana-ui/react/dialog`.
- **Style states by the attributes the parts write** (`[data-open]`, `[data-highlighted]`,
  `[data-starting-style]` / `[data-ending-style]` for motion) and geometry by their CSS variables
  (`--transform-origin`, `--available-height`, `--anchor-width`). Give popups a short entrance and
  exit (150 ms, opacity and a scale from `0.96`). Give everything that takes focus a visible
  `:focus-visible` ring: `2px` of `--ring`, `2px` out.
- **Only the shared values for colour and depth**: `--surface`, `--raised`, `--ink`, `--quiet`,
  `--line`, `--accent`, `--on-accent`, `--ring`, `--danger`, and `--shadow` for what floats
  (`src/theme.css`). In Tailwind they are the colours `surface`, `raised`, `ink`, `quiet`, `line`,
  `accent`, `on-accent`, `ring`, `danger` (`bg-surface`, `text-quiet`, `border-line`,
  `outline-ring`) and the shadow `shadow-float`; in Kirana, `theme.surface` … `theme.onAccent` and
  `theme.shadow` from `src/tokens.ts`. No other colours, except `transparent`, and
  `rgb(0 0 0 / 0.4)` for a backdrop. The greys are a cool neutral, the primary action is ink on
  white (`--accent`), and the one blue is the focus ring.
- **Build from the recipes below** (button, field, popup, list row, dialog, choice and track
  controls, icons, type): copy the block in the styling you are writing and rename its classes.
  Do not invent a size, a corner, a weight or a state a recipe already has.
- **Shape**: a control ("a key": a button, an input, a trigger) is `2.25rem` tall with `0.875rem`
  of inline padding and a `0.625rem` corner; a small one is `1.75rem` with a `0.5rem` corner;
  what floats or holds others (a popup, a panel, a dialog, a scroller's box) has a `0.875rem`
  corner; a pill is `9999px`. Spacing in `rem` steps of `0.25rem` (`0.875rem` and `0.625rem` only
  where a recipe has them).
- **Corners are concentric.** When one rounded shape sits inside another, closer to its edge than
  the outer one's corner, the inner corner is the outer corner less the gap between them:
  `inner = outer − gap`, never below `0.125rem` (if it would be, widen the gap or square the
  inner shape off). Where the gap is at least the outer corner, the inner shape takes its own
  corner from the recipes. Count the gap as the outer shape's padding; its hairline is not
  counted. So:
  - a popup at `0.875rem` with `0.25rem` of padding has its rows at `0.625rem`, not `0.5rem`;
  - a key at `0.625rem` holding a button, a chip or a thumb `0.25rem` in has it at `0.375rem`
    (a field's clear button, a stepper's buttons, a segmented control's sliding piece);
  - a pill holding a pill (a switch and its thumb, a track and its fill) stays a pill;
  - a scroller's box at `0.875rem` keeps its messages `1rem` in, so they keep their own corner;
  - a dialog at `0.875rem` with `1.5rem` of padding: what is inside takes its own corners, and a
    close button sits `1rem` in from the corner, never closer.
- **Depth**: what floats over the page (a popup, a menu, a dialog, a slider's thumb, a button over
  a list) has `--shadow`; nothing else has a shadow.
- **States change colour only**, in 150 ms: nothing moves or resizes on press, hover or right
  click (the `still` check holds that). Disabled is `opacity: 0.5` and `pointer-events: none`,
  for `:disabled` and `[data-disabled]` both.
- **Icons are inline SVGs in the markup**, never a text glyph (`+`, `–`, `▾`, `↓`, `✓`) and never
  an icon package: `width="16" height="16" viewBox="0 0 16 16" fill="none"
  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
  aria-hidden="true"` as attributes, so the raw styling still draws them sanely. A chevron that
  turns with its part's state reads it through its parent: `.trigger[data-panel-open] > .icon`,
  Tailwind's `group` and `group-data-panel-open:`, a Kirana `relation`.
- **Scroll areas have thin themed scrollbars**: `scrollbar-width: thin` and
  `scrollbar-color: var(--line) transparent` (Tailwind `[scrollbar-width:thin]
  [scrollbar-color:var(--line)_transparent]`), never the system's with its arrows.
- **A hairline between items, none under the last**: in CSS and Kirana write the border on
  `:not(:last-child)` (`border-b border-line last:border-b-0` in Tailwind), so the last item has no
  border on any side in all three.
- **Tailwind 4 syntax**: a boolean data attribute is a variant by its name
  (`data-open:opacity-100`, `data-starting-style:opacity-0`), a valued one is
  `data-[side=top]:…`; a CSS variable is `h-(--collapsible-panel-height)`,
  `origin-(--transform-origin)`. No `@apply`, no config. One trap: `outline-none` beside
  `focus-visible:outline-2` draws no ring, because `outline-none` sets the outline's style and
  `outline-2` only its width; drop `outline-none`, or add `focus-visible:outline-solid`.
- **Kirana**: a state is a condition on a value, `{ base: …, "[data-open]": …, ":hover": … }`.
  Write longhands, never a shorthand the compiler cannot split: `borderWidth` + `borderStyle` +
  `borderColor`, `outlineWidth` + `outlineStyle` + `outlineColor`, `fontFamily: "inherit"` +
  `fontSize: "inherit"` (not `font`), `paddingBlock` / `paddingInline`, `transitionProperty` +
  `transitionDuration`. A pseudo-element is a nested key (`"::after": {…}`). Colours are
  `theme.*` tokens.
- **What each styling starts from differs, so say everything.** Tailwind's preflight zeroes
  margins, removes a button's border and background, and makes `font` inherit; plain CSS and
  Kirana start from the browser's defaults. So in CSS and Kirana write `margin: 0` on headings
  and paragraphs, a button's `border`, `background` and `font: inherit` (in Kirana:
  `fontFamily`, `fontSize` **and** `lineHeight: "inherit"`), and in Tailwind write the border a
  button should have. Sizes are border-box in all three (`theme.css`). The check at the end
  compares every element's computed styles and box across the three, at rest and pressed
  (Tailwind's empty ring and inset shadows in front of `shadow-float` draw nothing, and are not
  counted).
- **No inline `style`, no ids the library does not need, no other packages.**

## Recipes

The pieces every demo is made of, decided once. Copy the block in the styling you are writing, rename the classes to the names your demo's `s` uses, and keep the values. A class here is a name for a look, not a name a demo must use: one demo's `button` may be the primary recipe, another's `cancel` the secondary. In Tailwind a recipe that shares a base is written as a constant the variants extend (`` `${key} bg-accent …` ``, as `src/demos/button/tailwind.ts` does); in Kirana as an object the variants spread (`css({ ...button, … })`). `src/demos/button`, `input`, `field` and `label` are built from them exactly; the dialog, the select, the scroller, the accordion and the checkbox show them in place.

### Type

| Role                                                                | Size / line                     | Weight                        | Colour                                                                    |
| ------------------------------------------------------------------- | ------------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| A dialog's or a panel's title                                       | `1rem` / `1.5rem`               | `600`                         | `--ink`                                                                   |
| A label, a control's text, a row                                    | `0.875rem` / `1.5` (the body's) | `500`                         | `--ink`                                                                   |
| Body text                                                           | `0.875rem` / `1.5`              | `400`                         | `--ink`                                                                   |
| A note: a description, an error, a hint, a group's label, a tooltip | `0.8125rem` / `1.25rem`         | `400` (a group's label `500`) | `--quiet` (an error `--danger`)                                           |
| A figure (a count, a price, a time)                                 | the text's                      | the text's                    | `font-variant-numeric: tabular-nums`, so it keeps its width as it changes |

One face, Geist, from `theme.css`: a reader who copies a demo installs nothing else. Code inside a demo is `ui-monospace, monospace`.

### Icons

Each is the same `<svg>` with one geometry, the path inside it changed:

```tsx
<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.5"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-hidden="true"
>
  …
</svg>
```

| Icon                                          | Inside                                                                                                                                                                                                                                 |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| chevron down                                  | `<path d="M4 6l4 4 4-4" />`                                                                                                                                                                                                            |
| chevron up                                    | `<path d="M4 10l4-4 4 4" />`                                                                                                                                                                                                           |
| chevron left                                  | `<path d="M10 4L6 8l4 4" />`                                                                                                                                                                                                           |
| chevron right                                 | `<path d="M6 4l4 4-4 4" />`                                                                                                                                                                                                            |
| check                                         | `<path d="M3.5 8.5l3 3 6-7" />`                                                                                                                                                                                                        |
| plus                                          | `<path d="M8 3.5v9M3.5 8h9" />`                                                                                                                                                                                                        |
| minus                                         | `<path d="M3.5 8h9" />`                                                                                                                                                                                                                |
| close                                         | `<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />`                                                                                                                                                                                              |
| arrow down                                    | `<path d="M8 3v10M4 9l4 4 4-4" />`                                                                                                                                                                                                     |
| arrow up                                      | `<path d="M8 13V3M4 7l4-4 4 4" />`                                                                                                                                                                                                     |
| arrow left                                    | `<path d="M13 8H3M7 4L3 8l4 4" />`                                                                                                                                                                                                     |
| arrow right                                   | `<path d="M3 8h10M9 4l4 4-4 4" />`                                                                                                                                                                                                     |
| search                                        | `<circle cx="7" cy="7" r="4.25" /> <path d="M10.25 10.25L13.5 13.5" />`                                                                                                                                                                |
| calendar                                      | `<rect x="2.5" y="3.5" width="11" height="10" rx="2" /> <path d="M2.5 7h11M5.5 2v3M10.5 2v3" />`                                                                                                                                       |
| more                                          | `<circle cx="4" cy="8" r="0.75" /> <circle cx="8" cy="8" r="0.75" /> <circle cx="12" cy="8" r="0.75" />`                                                                                                                               |
| eye                                           | `<path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z" /> <circle cx="8" cy="8" r="2" />`                                                                                                                    |
| eye off                                       | `<path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z" /> <circle cx="8" cy="8" r="2" /> <path d="M3 3l10 10" />`                                                                                            |
| pencil                                        | `<path d="M3 13h2.5l7.25-7.25-2.5-2.5L3 10.5V13z" />`                                                                                                                                                                                  |
| star                                          | `<path d="M8 2.25l1.84 3.73 4.12.6-2.98 2.9.7 4.1L8 11.63l-3.68 1.95.7-4.1-2.98-2.9 4.12-.6z" />`                                                                                                                                      |
| file                                          | `<path d="M4 2h5l3 3v9H4z" />`                                                                                                                                                                                                         |
| grip                                          | `<circle cx="5.5" cy="3.5" r="0.75" /> <circle cx="10.5" cy="3.5" r="0.75" /> <circle cx="5.5" cy="8" r="0.75" /> <circle cx="10.5" cy="8" r="0.75" /> <circle cx="5.5" cy="12.5" r="0.75" /> <circle cx="10.5" cy="12.5" r="0.75" />` |
| sort (unsorted; sorted is chevron up or down) | `<path d="M5 6l3-3 3 3M5 10l3 3 3-3" />`                                                                                                                                                                                               |

An icon takes its colour from the text (`currentColor`): set `color` on the element round it, or give the `<svg>` a name in `s` for a colour or a turn of its own.

### Button

One height for every button, `2.25rem`, and a small one, `1.75rem`, for dense places (a toolbar, a row's action). Primary is ink on white and darkens nothing: it fades to `0.9` on hover and `0.8` when pressed. Secondary is outlined on the surface, quiet has no border, only a fill under the pointer, danger is the primary in `--danger`. An icon goes before the label, `0.5rem` from it; an icon-only button is square and has an `aria-label`. A button that stays pressed or chosen among others in a row (a page in pagination, a toolbar's toggle, a toggle group's piece, a tab drawn as a piece) is `--raised` with a hairline, never an ink fill. The library writes no busy state, so a busy button is a disabled one whose label says so ("Saving").

```css
/* What every button shares; a variant below sets its colours. */
.button {
  display: inline-flex;
  height: 2.25rem;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0 0.875rem;
  border: 1px solid transparent;
  border-radius: 0.625rem;
  font: inherit;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition-property: background-color, border-color, opacity;
  transition-duration: 150ms;
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
}

.button:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.button:disabled,
.button[data-disabled] {
  opacity: 0.5;
  pointer-events: none;
}

.primary {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.primary:hover {
  opacity: 0.9;
}

.primary:active {
  opacity: 0.8;
}

.secondary {
  border-color: var(--line);
  background: var(--surface);
  color: var(--ink);
}

.quiet {
  background: transparent;
  color: var(--ink);
}

.secondary:hover,
.quiet:hover {
  background: var(--raised);
}

.secondary:active,
.quiet:active {
  background: var(--line);
}

.danger {
  border-color: var(--danger);
  background: var(--danger);
  color: var(--on-accent);
}

/* Dense places. */
.small {
  height: 1.75rem;
  gap: 0.25rem;
  padding: 0 0.75rem;
  border-radius: 0.5rem;
}

/* Square, its icon alone. */
.icon {
  width: 2.25rem;
  padding: 0;
}
```

Tailwind:

```ts
{
  button: "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-[0.625rem] border border-transparent px-3.5 font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
  primary: "border-accent bg-accent text-on-accent hover:opacity-90 active:opacity-80",
  secondary: "border-line bg-surface text-ink hover:bg-raised active:bg-line",
  quiet: "bg-transparent text-ink hover:bg-raised active:bg-line",
  danger: "border-danger bg-danger text-on-accent hover:opacity-90 active:opacity-80",
  small: "h-7 gap-1 rounded-lg px-3",
  icon: "w-9 px-0",
}
```

Kirana:

```ts
// What every button shares; a variant spreads it and sets its colours.
const button = {
  display: "inline-flex",
  height: "2.25rem",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
  margin: "0",
  paddingBlock: "0",
  paddingInline: "0.875rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "0.625rem",
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontWeight: "500",
  whiteSpace: "nowrap",
  cursor: "pointer",
  pointerEvents: { ":disabled": "none", "[data-disabled]": "none" },
  transitionProperty: "background-color, border-color, opacity",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

export const primary = css({
  ...button,
  borderColor: theme.accent,
  backgroundColor: theme.accent,
  color: theme.onAccent,
  opacity: {
    ":hover": "0.9",
    ":active": "0.8",
    ":disabled": "0.5",
    "[data-disabled]": "0.5",
  },
})

export const secondary = css({
  ...button,
  borderColor: theme.line,
  backgroundColor: {
    base: theme.surface,
    ":hover": theme.raised,
    ":active": theme.line,
  },
  color: theme.ink,
  opacity: { ":disabled": "0.5", "[data-disabled]": "0.5" },
})

// Quiet: as secondary, with `borderColor: "transparent"` and `base: "transparent"`.
// Danger: as primary, in `theme.danger`.
// Small: `height: "1.75rem"`, `gap: "0.25rem"`, `paddingInline: "0.75rem"`,
// `borderRadius: "0.5rem"`. Icon-only: `width` the height, `paddingInline: "0"`.
```

### Field

A label over its control, `0.5rem` apart; a description or an error under it, small and quiet. The control's hairline darkens to `--quiet` under the pointer, turns `--danger` while the value is wrong, and takes the focus ring; read-only fills it with `--raised`. A textarea is the same box, `5rem` tall at least. A control with something inside it (an icon before, a clear button or a stepper after) is a group that wears the field's box, its input bare inside; the buttons in it sit `0.25rem` in, so their corner is `0.625 − 0.25 = 0.375rem`. A field and a button on one row line up at their foot: both are `2.25rem` tall.

```css
.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.label {
  color: var(--ink);
  font-weight: 500;
}

.input {
  width: 100%;
  height: 2.25rem;
  margin: 0;
  padding: 0 0.875rem;
  border: 1px solid var(--line);
  border-radius: 0.625rem;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  transition: border-color 150ms cubic-bezier(0, 0, 0.2, 1);
}

.input::placeholder {
  color: var(--quiet);
  opacity: 1;
}

.input:hover {
  border-color: var(--quiet);
}

/* The field found the value wrong. */
.input[data-invalid] {
  border-color: var(--danger);
}

.input:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.input:read-only {
  background: var(--raised);
}

.input:disabled,
.input[data-disabled] {
  opacity: 0.5;
  pointer-events: none;
}

/* A textarea: the input's rules, and these. */
.textarea {
  height: auto;
  min-height: 5rem;
  padding: 0.5rem 0.875rem;
  resize: vertical;
}

.description,
.error {
  margin: 0;
  color: var(--quiet);
  font-size: 0.8125rem;
  line-height: 1.25rem;
}

.error {
  color: var(--danger);
}

/* An input with an icon before it, or a button after it: the group is the box. */
.group {
  display: flex;
  height: 2.25rem;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.25rem 0 0.875rem;
  border: 1px solid var(--line);
  border-radius: 0.625rem;
  background: var(--surface);
  color: var(--quiet);
}

.group:hover {
  border-color: var(--quiet);
}

.group:focus-within {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.bare {
  flex: 1 1 0%;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  outline: none;
}

/* A clear button or a stepper's button, 0.25rem in: 0.625rem − 0.25rem. */
.inner {
  display: inline-flex;
  width: 1.75rem;
  height: 1.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--quiet);
  font: inherit;
  cursor: pointer;
}

.inner:hover {
  background: var(--raised);
  color: var(--ink);
}

/* A field and its button on one row. */
.row {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
}
```

Tailwind:

```ts
{
  field: "flex flex-col gap-2",
  label: "font-medium text-ink",
  input: "m-0 h-9 w-full rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink transition-[border-color] duration-150 ease-out placeholder:text-quiet placeholder:opacity-100 hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring read-only:bg-raised disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:border-danger",
  // textarea: the input's, with h-auto min-h-20 py-2 resize-y
  description: "m-0 text-[0.8125rem]/5 text-quiet",
  error: "m-0 text-[0.8125rem]/5 text-danger",
  group: "flex h-9 items-center gap-2 rounded-[0.625rem] border border-line bg-surface ps-3.5 pe-1 text-quiet hover:border-quiet focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
  bare: "m-0 h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-ink outline-none",
  inner: "m-0 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet hover:bg-raised hover:text-ink",
  row: "flex items-end gap-2",
}
```

Kirana:

```ts
export const field = css({
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
})

export const label = css({ color: theme.ink, fontWeight: "500" })

export const input = css({
  width: "100%",
  height: "2.25rem",
  margin: "0",
  paddingBlock: "0",
  paddingInline: "0.875rem",
  borderWidth: "1px",
  borderStyle: "solid",
  // The field found the value wrong.
  borderColor: {
    base: theme.line,
    ":hover": theme.quiet,
    "[data-invalid]": theme.danger,
  },
  borderRadius: "0.625rem",
  backgroundColor: { base: theme.surface, ":read-only": theme.raised },
  color: theme.ink,
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  opacity: { ":disabled": "0.5", "[data-disabled]": "0.5" },
  pointerEvents: { ":disabled": "none", "[data-disabled]": "none" },
  transitionProperty: "border-color",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
  "::placeholder": { color: theme.quiet, opacity: "1" },
})

export const description = css({
  margin: "0",
  color: theme.quiet,
  fontSize: "0.8125rem",
  lineHeight: "1.25rem",
})
// The error: the description's, in `theme.danger`.

export const group = css({
  display: "flex",
  height: "2.25rem",
  alignItems: "center",
  gap: "0.5rem",
  paddingInlineStart: "0.875rem",
  paddingInlineEnd: "0.25rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: { base: theme.line, ":hover": theme.quiet },
  borderRadius: "0.625rem",
  backgroundColor: theme.surface,
  color: theme.quiet,
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-within": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
})

// A clear button or a stepper's button, 0.25rem in: 0.625rem less 0.25rem.
export const inner = css({
  display: "inline-flex",
  width: "1.75rem",
  height: "1.75rem",
  flexShrink: "0",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  padding: "0",
  borderWidth: "0",
  borderRadius: "0.375rem",
  backgroundColor: { base: "transparent", ":hover": theme.raised },
  color: { base: theme.quiet, ":hover": theme.ink },
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  cursor: "pointer",
})
// The bare input inside a group: `flexGrow: "1"`, `minWidth: "0"`, `height: "100%"`, no border,
// `backgroundColor: "transparent"`, `outlineStyle: "none"`.
```

### Popup

Everything that opens over the page (a menu, a select's or a combobox's list, a popover, a hover card) is one surface with a hairline, a `0.875rem` corner and the shadow, placed `6px` off its trigger (`sideOffset={6}`; `sideOffset={10}` for a popup with an arrow, so the arrow has room), growing from its trigger (`--transform-origin`). A list's popup has `0.25rem` of padding and a thin scrollbar; a popover of words has `1rem` (then what is inside takes its own corners). A command's or a combobox's input at the head of its box is `2.75rem` tall with a hairline under it and its focus ring drawn inside (`outline-offset: -2px`), the box clipping what is outside it. A tooltip is its small form: ink, no hairline, `0.5rem` corner. An arrow, where the component draws one, is a `0.625rem` square turned 45°, in the popup's fill, its hairline on the two sides away from the popup.

```css
.popup {
  padding: 0.25rem;
  border: 1px solid var(--line);
  border-radius: 0.875rem;
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow);
  outline: none;
  transform-origin: var(--transform-origin);
  transition-property: opacity, scale;
  transition-duration: 150ms;
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
}

/* What it animates in from, and out to. */
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  scale: 0.96;
}

/* A list's popup, as wide as its trigger and as tall as there is room. */
.list {
  min-width: var(--anchor-width);
  max-height: var(--available-height);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}

/* The small form: the popup's motion, and these. */
.tooltip {
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 0.8125rem;
  line-height: 1.25rem;
  box-shadow: var(--shadow);
}

.arrow {
  width: 0.625rem;
  height: 0.625rem;
  border: 1px solid var(--line);
  background: var(--surface);
  rotate: 45deg;
}

/* Under its trigger: on the popup's top edge, its hairline up. */
.arrow[data-side="bottom"] {
  top: -0.3125rem;
  border-right: 0;
  border-bottom: 0;
}

.arrow[data-side="top"] {
  bottom: -0.3125rem;
  border-top: 0;
  border-left: 0;
}
```

Tailwind:

```ts
{
  popup: "rounded-[0.875rem] border border-line bg-surface p-1 text-ink shadow-float outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  list: "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]",
  tooltip: "rounded-lg bg-accent px-2 py-1 text-[0.8125rem]/5 text-on-accent shadow-float",
  arrow: "size-2.5 rotate-45 border border-line bg-surface data-[side=bottom]:-top-1.25 data-[side=bottom]:border-r-0 data-[side=bottom]:border-b-0 data-[side=top]:-bottom-1.25 data-[side=top]:border-t-0 data-[side=top]:border-l-0",
}
```

Kirana:

```ts
export const popup = css({
  padding: "0.25rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: theme.line,
  borderRadius: "0.875rem",
  backgroundColor: theme.surface,
  color: theme.ink,
  boxShadow: theme.shadow,
  outlineStyle: "none",
  transformOrigin: "var(--transform-origin)",
  // What it animates in from, and out to.
  opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
  scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
  transitionProperty: "opacity, scale",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
})
// A list's popup adds `minWidth: "var(--anchor-width)"`,
// `maxHeight: "var(--available-height)"`, `overflowY: "auto"`, `scrollbarWidth: "thin"` and
// `scrollbarColor: `${theme.line} transparent``.

export const tooltip = css({
  paddingBlock: "0.25rem",
  paddingInline: "0.5rem",
  borderRadius: "0.5rem",
  backgroundColor: theme.accent,
  color: theme.onAccent,
  fontSize: "0.8125rem",
  lineHeight: "1.25rem",
  boxShadow: theme.shadow,
})

export const arrow = css({
  width: "0.625rem",
  height: "0.625rem",
  borderStyle: "solid",
  borderColor: theme.line,
  borderTopWidth: { base: "1px", '[data-side="top"]': "0" },
  borderLeftWidth: { base: "1px", '[data-side="top"]': "0" },
  borderRightWidth: { base: "1px", '[data-side="bottom"]': "0" },
  borderBottomWidth: { base: "1px", '[data-side="bottom"]': "0" },
  backgroundColor: theme.surface,
  rotate: "45deg",
  top: { '[data-side="bottom"]': "-0.3125rem" },
  bottom: { '[data-side="top"]': "-0.3125rem" },
})
```

### List row

A row in a popup or a list box is `2rem` tall, its corner the popup's less its padding (`0.625rem`), `0.625rem` of text inset. The row under the pointer or the keys is `--raised`; in a list that chooses (a select, a combobox, a list box) the chosen row is set at `500` and carries the check at its end, while a menu's checked item keeps `400` beside its check; a disabled one is `--quiet` and takes no pointer. A group's label is small, quiet and medium above its rows; a separator is a hairline across the whole popup; a shortcut or a hint sits at the row's end, small and quiet.

```css
.item {
  display: flex;
  height: 2rem;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.5rem 0 0.625rem;
  /* The popup's corner less its padding: concentric with it. */
  border-radius: 0.625rem;
  cursor: default;
  user-select: none;
  outline: none;
}

/* The row the pointer or the keys are on. */
.item[data-highlighted] {
  background: var(--raised);
}

.item[data-selected] {
  font-weight: 500;
}

.item[data-disabled] {
  color: var(--quiet);
  pointer-events: none;
}

/* The check, or a shortcut, at the row's end. */
.indicator,
.hint {
  display: flex;
  margin-inline-start: auto;
}

.hint {
  color: var(--quiet);
  font-size: 0.8125rem;
}

.groupLabel {
  padding: 0.5rem 0.625rem 0.25rem;
  color: var(--quiet);
  font-size: 0.8125rem;
  font-weight: 500;
}

/* Across the whole popup, through its padding. */
.separator {
  height: 1px;
  margin: 0.25rem -0.25rem;
  background: var(--line);
}
```

Tailwind:

```ts
{
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 outline-none select-none data-disabled:pointer-events-none data-disabled:text-quiet data-highlighted:bg-raised data-selected:font-medium",
  indicator: "ms-auto flex",
  hint: "ms-auto flex text-[0.8125rem] text-quiet",
  groupLabel: "px-2.5 pt-2 pb-1 text-[0.8125rem] font-medium text-quiet",
  separator: "-mx-1 my-1 h-px bg-line",
}
```

Kirana:

```ts
export const item = css({
  display: "flex",
  height: "2rem",
  alignItems: "center",
  gap: "0.5rem",
  paddingInlineStart: "0.625rem",
  paddingInlineEnd: "0.5rem",
  // The popup's corner less its padding: concentric with it.
  borderRadius: "0.625rem",
  backgroundColor: { "[data-highlighted]": theme.raised },
  color: { "[data-disabled]": theme.quiet },
  fontWeight: { "[data-selected]": "500" },
  pointerEvents: { "[data-disabled]": "none" },
  cursor: "default",
  userSelect: "none",
  outlineStyle: "none",
})

// The check at the row's end; a hint adds `color: theme.quiet`, `fontSize: "0.8125rem"`.
export const indicator = css({ display: "flex", marginInlineStart: "auto" })

export const groupLabel = css({
  paddingBlockStart: "0.5rem",
  paddingBlockEnd: "0.25rem",
  paddingInline: "0.625rem",
  color: theme.quiet,
  fontSize: "0.8125rem",
  fontWeight: "500",
})

export const separator = css({
  height: "1px",
  marginBlock: "0.25rem",
  marginInline: "-0.25rem",
  backgroundColor: theme.line,
})
```

### Dialog and drawer

A dialog is a pane in the middle of the page over a backdrop: `24rem` wide at most, `1.5rem` of padding, its title at `1rem`/`600`, its description quiet under it, the body `1.25rem` below, the actions at the end of a row `1.5rem` below that, the primary last. A close button, where there is one, is a small quiet icon button `1rem` in from the corner (the gap is then at least the corner, so it keeps its own). A drawer is the same pane held `0.5rem` off the edge it comes from, and slides in from it.

```css
.backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.4);
  transition: opacity 150ms cubic-bezier(0, 0, 0.2, 1);
}

.panel {
  position: fixed;
  top: 50%;
  left: 50%;
  width: 24rem;
  max-width: calc(100vw - 2rem);
  padding: 1.5rem;
  border: 1px solid var(--line);
  border-radius: 0.875rem;
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow);
  translate: -50% -50%;
  transition:
    opacity 150ms cubic-bezier(0, 0, 0.2, 1),
    scale 150ms cubic-bezier(0, 0, 0.2, 1);
}

.backdrop[data-starting-style],
.backdrop[data-ending-style] {
  opacity: 0;
}

.panel[data-starting-style],
.panel[data-ending-style] {
  opacity: 0;
  scale: 0.96;
}

.title {
  margin: 0;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 600;
}

.description {
  margin: 0.25rem 0 0;
  color: var(--quiet);
}

.body {
  display: grid;
  gap: 1rem;
  margin-top: 1.25rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

/* With the small quiet icon button's rules. */
.close {
  position: absolute;
  top: 1rem;
  right: 1rem;
}

/* A drawer: the panel's look, at an edge. */
.drawer {
  position: fixed;
  top: 0.5rem;
  right: 0.5rem;
  bottom: 0.5rem;
  width: min(22rem, calc(100vw - 1rem));
  transition: translate 250ms cubic-bezier(0.32, 0.72, 0, 1);
}

.drawer[data-starting-style],
.drawer[data-ending-style] {
  translate: calc(100% + 0.5rem) 0;
}
```

Tailwind:

```ts
{
  backdrop: "fixed inset-0 bg-[rgb(0_0_0/0.4)] transition-[opacity] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0",
  panel: "fixed top-1/2 left-1/2 w-96 max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-[0.875rem] border border-line bg-surface p-6 text-ink shadow-float transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  title: "m-0 text-[1rem]/6 font-semibold",
  description: "mx-0 mt-1 mb-0 text-quiet",
  body: "mt-5 grid gap-4",
  actions: "mt-6 flex justify-end gap-2",
  close: "absolute top-4 right-4",
  drawer: "fixed top-2 right-2 bottom-2 w-[min(22rem,calc(100vw-1rem))] transition-[translate] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:translate-x-[calc(100%+0.5rem)] data-starting-style:translate-x-[calc(100%+0.5rem)]",
}
```

Kirana:

```ts
export const panel = css({
  position: "fixed",
  top: "50%",
  left: "50%",
  width: "24rem",
  maxWidth: "calc(100vw - 2rem)",
  padding: "1.5rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: theme.line,
  borderRadius: "0.875rem",
  backgroundColor: theme.surface,
  color: theme.ink,
  boxShadow: theme.shadow,
  translate: "-50% -50%",
  opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
  scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
  transitionProperty: "opacity, scale",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
})

export const title = css({
  margin: "0",
  fontSize: "1rem",
  lineHeight: "1.5rem",
  fontWeight: "600",
})

export const actions = css({
  display: "flex",
  justifyContent: "flex-end",
  gap: "0.5rem",
  marginBlockStart: "1.5rem",
})
// The backdrop: `position: "fixed"`, `inset: "0"`, `backgroundColor: "rgb(0 0 0 / 0.4)"`, its
// opacity `"0"` while starting and ending. The description: `marginBlockStart: "0.25rem"`,
// `color: theme.quiet`. The close button: `position: "absolute"`, `top: "1rem"`, `right: "1rem"`.
```

### Choice controls

A checkbox is a `1.25rem` box at `0.375rem` (a key's corner would make it a circle), a radio the same circle; both take `--accent` when chosen, the check or a `0.5rem` dot in `--on-accent`, and their hairline darkens to `--quiet` under the pointer. A switch is a `2.25rem` by `1.25rem` pill, `--line` off and `--accent` on, its `1rem` thumb `0.125rem` in (a pill in a pill), `--quiet` while off and the surface while on. A toggle is the quiet button, `--raised` with a hairline while pressed. A segmented control is a `--raised` key with `0.25rem` of padding; its pieces are `1.75rem` tall at `0.375rem` (`0.625 − 0.25`), quiet, and the chosen one is the surface with a hairline. Each is labelled by the text beside it, `0.625rem` away, and takes the focus ring.

```css
.box {
  display: inline-flex;
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 0.375rem;
  background: var(--surface);
  color: var(--on-accent);
  transition-property: background-color, border-color;
  transition-duration: 150ms;
}

/* A radio: the box's rules, round, its dot inside. */
.radio {
  border-radius: 9999px;
}

.dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: currentColor;
}

.box:hover {
  border-color: var(--quiet);
}

.box[data-checked] {
  border-color: var(--accent);
  background: var(--accent);
}

.box:focus-visible,
.switch:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.switch {
  display: inline-flex;
  width: 2.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  margin: 0;
  padding: 0.125rem;
  border: 0;
  border-radius: 9999px;
  background: var(--line);
  cursor: pointer;
  transition: background-color 150ms;
}

.switch[data-checked] {
  background: var(--accent);
}

/* Quiet while off, so it reads on the track by night as by day. */
.thumb {
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  background: var(--quiet);
  transition-property: translate, background-color;
  transition-duration: 150ms;
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
}

.thumb[data-checked] {
  background: var(--surface);
  translate: 1rem 0;
}

/* A segmented control: a key, its pieces 0.25rem in at 0.625rem − 0.25rem. */
.segments {
  display: inline-flex;
  padding: 0.25rem;
  border-radius: 0.625rem;
  background: var(--raised);
}

.segment {
  height: 1.75rem;
  margin: 0;
  padding: 0 0.75rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--quiet);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}

/* The chosen one: its attribute is in the component's reference. */
.segment[data-pressed] {
  border-color: var(--line);
  background: var(--surface);
  color: var(--ink);
}
```

Tailwind:

```ts
{
  box: "m-0 inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-line bg-surface p-0 text-on-accent transition-[background-color,border-color] duration-150 hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-accent data-checked:bg-accent",
  // radio: the box's, with rounded-full
  dot: "size-2 rounded-full bg-current",
  switch: "m-0 inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-0 bg-line p-0.5 transition-[background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:bg-accent",
  thumb: "size-4 rounded-full bg-quiet transition-[translate,background-color] duration-150 ease-out data-checked:translate-x-4 data-checked:bg-surface",
  segments: "inline-flex rounded-[0.625rem] bg-raised p-1",
  segment: "m-0 h-7 cursor-pointer rounded-md border border-transparent bg-transparent px-3 font-medium text-quiet data-pressed:border-line data-pressed:bg-surface data-pressed:text-ink",
}
```

Kirana:

```ts
export const box = css({
  display: "inline-flex",
  width: "1.25rem",
  height: "1.25rem",
  flexShrink: "0",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  padding: "0",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: {
    base: theme.line,
    ":hover": theme.quiet,
    "[data-checked]": theme.accent,
  },
  // A radio: "9999px".
  borderRadius: "0.375rem",
  backgroundColor: { base: theme.surface, "[data-checked]": theme.accent },
  color: theme.onAccent,
  transitionProperty: "background-color, border-color",
  transitionDuration: "150ms",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
})

export const switchTrack = css({
  display: "inline-flex",
  width: "2.25rem",
  height: "1.25rem",
  flexShrink: "0",
  margin: "0",
  padding: "0.125rem",
  borderWidth: "0",
  borderRadius: "9999px",
  backgroundColor: { base: theme.line, "[data-checked]": theme.accent },
  cursor: "pointer",
  transitionProperty: "background-color",
  transitionDuration: "150ms",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
})

// Quiet while off, so it reads on the track by night as by day.
export const thumb = css({
  width: "1rem",
  height: "1rem",
  borderRadius: "9999px",
  backgroundColor: { base: theme.quiet, "[data-checked]": theme.surface },
  translate: { "[data-checked]": "1rem 0" },
  transitionProperty: "translate, background-color",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
})

export const segment = css({
  height: "1.75rem",
  margin: "0",
  paddingBlock: "0",
  paddingInline: "0.75rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: { base: "transparent", "[data-pressed]": theme.line },
  borderRadius: "0.375rem",
  backgroundColor: { base: "transparent", "[data-pressed]": theme.surface },
  color: { base: theme.quiet, "[data-pressed]": theme.ink },
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontWeight: "500",
  cursor: "pointer",
})
// The segments round them: `display: "inline-flex"`, `padding: "0.25rem"`,
// `borderRadius: "0.625rem"`, `backgroundColor: theme.raised`.
```

### Calendar

A calendar (and a date picker's popup) is a panel at `0.875rem` with `0.5rem` of padding; its arrows and days are one quiet key, `2.25rem` square, at `0.875 − 0.5 = 0.375rem`, figures in tabular numerals. Today is outlined with a hairline and set at `500`; the chosen day is filled, ink on white; the days of the months either side are quiet; the weekdays are a small quiet note. A month or a year picker is the same panel with wider keys.

```css
/* A panel: its keys sit 0.5rem in, so their corner is 0.875rem less 0.5rem. */
.root {
  padding: 0.5rem;
  border: 1px solid var(--line);
  border-radius: 0.875rem;
  background: var(--surface);
  color: var(--ink);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.heading {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

/* The arrows and the days are one key: square, quiet, as wide as a column. */
.arrow,
.day {
  display: inline-flex;
  width: 2.25rem;
  height: 2.25rem;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition-property: background-color, border-color, color;
  transition-duration: 150ms;
  transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
}

.arrow:hover,
.day:hover {
  background: var(--raised);
}

.arrow:active,
.day:active {
  background: var(--line);
}

.arrow:focus-visible,
.day:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

.arrow:disabled,
.arrow[data-disabled],
.day[data-disabled] {
  opacity: 0.5;
  pointer-events: none;
}

.grid {
  border-collapse: collapse;
}

.weekday {
  height: 1.5rem;
  padding: 0;
  color: var(--quiet);
  font-size: 0.8125rem;
  font-weight: 400;
  text-align: center;
}

.cell {
  padding: 0;
}

/* The days of the months either side. */
.day[data-outside-month]:not([data-selected]) {
  color: var(--quiet);
}

/* Today is outlined, the chosen day filled. */
.day[data-today]:not([data-selected]) {
  border-color: var(--line);
  font-weight: 500;
}

.day[data-selected] {
  background: var(--accent);
  color: var(--on-accent);
}
```

Tailwind:

```ts
{
  key: "m-0 inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent p-0 text-ink tabular-nums transition-[background-color,border-color,color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line data-disabled:pointer-events-none data-disabled:opacity-50",
  root: "rounded-[0.875rem] border border-line bg-surface p-2 text-ink",
  weekday: "h-6 p-0 text-center text-[0.8125rem] font-normal text-quiet",
  // day: the key's classes, then data-outside-month:not-data-selected:text-quiet data-selected:bg-accent data-selected:text-on-accent data-today:not-data-selected:border-line data-today:not-data-selected:font-medium
}
```

Kirana:

```ts
/** The arrows and the days are one key: square, quiet, as wide as a column. */
const key = {
  display: "inline-flex",
  width: "2.25rem",
  height: "2.25rem",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  padding: "0",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "0.375rem",
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontVariantNumeric: "tabular-nums",
  cursor: "pointer",
  opacity: { "[data-disabled]": "0.5" },
  pointerEvents: { "[data-disabled]": "none" },
  transitionProperty: "background-color, border-color, color",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

// In the demo's object:
// A panel: its keys sit 0.5rem in, so their corner is 0.875rem less 0.5rem.
root: css({
  padding: "0.5rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: theme.line,
  borderRadius: "0.875rem",
  backgroundColor: theme.surface,
  color: theme.ink,
}),
// The days either side are quiet; today is outlined, the chosen day filled.
day: css({
  ...key,
  borderColor: {
    base: "transparent",
    "[data-today]": { ":not([data-selected])": theme.line },
  },
  backgroundColor: {
    base: "transparent",
    ":hover": theme.raised,
    ":active": theme.line,
    "[data-selected]": theme.accent,
  },
  color: {
    base: theme.ink,
    "[data-outside-month]": { ":not([data-selected])": theme.quiet },
    "[data-selected]": theme.onAccent,
  },
  fontWeight: {
    base: "inherit",
    "[data-today]": { ":not([data-selected])": "500" },
  },
}),
```

### Track controls

A slider, a progress bar and a meter share one track: `0.375rem` tall, a pill, `--line`, filled with `--accent`. A slider's thumb is a `1rem` circle on the surface with a `--quiet` rim and the shadow (it floats over the track), and takes the focus ring. A scroll area's own scrollbar is `0.5rem` wide with `0.375rem` of padding at its ends and `0.125rem` at its sides, so its thumb stays inside the box's `0.875rem` corner; the thumb is a `--line` pill.

```css
.track {
  position: relative;
  height: 0.375rem;
  flex-grow: 1;
  border-radius: 9999px;
  background: var(--line);
}

.fill {
  height: 100%;
  border-radius: 9999px;
  background: var(--accent);
}

/* A progress bar's fill moves to its value. */
.progress {
  transition: width 200ms cubic-bezier(0, 0, 0.2, 1);
}

/* Its rim in --quiet: a --line one vanishes by night. */
.handle {
  width: 1rem;
  height: 1rem;
  border: 1px solid var(--quiet);
  border-radius: 9999px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.handle:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

/* Padded at its ends, so the thumb stays inside the box's 0.875rem corner. */
.scrollbar {
  display: flex;
  width: 0.5rem;
  padding: 0.375rem 0.125rem;
}

.scrollThumb {
  flex-grow: 1;
  border-radius: 9999px;
  background: var(--line);
}
```

Tailwind:

```ts
{
  track: "relative h-1.5 grow rounded-full bg-line",
  fill: "h-full rounded-full bg-accent",
  progress: "transition-[width] duration-200 ease-out",
  handle: "size-4 rounded-full border border-quiet bg-surface shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  scrollbar: "flex w-2 px-0.5 py-1.5",
  scrollThumb: "grow rounded-full bg-line",
}
```

Kirana:

```ts
export const track = css({
  position: "relative",
  height: "0.375rem",
  flexGrow: "1",
  borderRadius: "9999px",
  backgroundColor: theme.line,
})

export const fill = css({
  height: "100%",
  borderRadius: "9999px",
  backgroundColor: theme.accent,
})

// Its rim in theme.quiet: a theme.line one vanishes by night.
export const handle = css({
  width: "1rem",
  height: "1rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: theme.quiet,
  borderRadius: "9999px",
  backgroundColor: theme.surface,
  boxShadow: theme.shadow,
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
})
```

## Checking

From the repository root, on your own folders only:

    vp check --fix apps/preview-primitives/src/demos/<slug>

It formats, type-checks and runs Kirana's own diagnostics on `kirana.ts`: zero errors and zero
warnings before a demo is done. Do not build the app and do not start a server: one build at the
end draws every demo and compares its three stylings.

That end is one task, which CI runs when this app changes:

    vp run primitives:demos

It builds the preview and, in a real browser, holds every demo to two things
(`scripts/primitives-demo-checks.ts`): **same**, each element's computed styles and box in CSS Modules
against Tailwind and against Kirana, at rest, after the first control is pressed, with it focused from the keys (its ring), and with the site's theme set against the system's (dark on a light system, light on a dark one, where each styling must follow the site and the light theme must give the colours a light system does); and
**still**, that control's place before and after a press, a hover and a right click, and after
Escape. With the preview built, `bun scripts/primitives-demo-checks.ts <slug> …` checks the demos you
name, and `--only same` or `--only still` one of the two.

## What the page does with a demo

- **It stands on one white pane** with a rim of glass, in front of the docs card's field (the
  card draws the field, in the component's own colourway; the page is transparent over it).
  Opened on its own, the page has a quiet ground and the pane a hairline. The pane is the page's
  (`src/frame.css`), not the example's: it is in no styling's code. A popup is drawn at the end
  of the body, outside the pane, over the field. A frame narrower than the demo on its pane (a
  phone's) draws it smaller, through the root's font size.
- **It is centred in the frame, then held by its top edge** from the first time it is used
  (`src/main.tsx`), so what opens or grows goes downwards and nothing above it moves. The demo is
  never laid out by `<body>`: a popup is drawn at the end of the body, and a body that laid its
  children out would move the demo each time one came or went.
- **Each part's element carries its name**, `data-part="Dialog.Trigger"`, written by the build
  from the markup (`vite.config.ts`, `partNames`, which reads the tags with `src/parts.ts`): do
  not write it by hand. Only the library's parts are named: a dotted tag, or a name imported from
  `@kirana-ui/react`. A component of the demo's own (a tree's `Folder`) is not a part. A tag is
  named however it is written: across lines, closing itself, or with type arguments
  (`<Tour.Popup<Step> …>`); `src/parts.test.ts` holds those shapes.
- **`?view=anatomy`** draws the same demo opened, on its pane, each part named by a small pill on
  the ground round it with a thin wire to the part, its outline a soft line following the part's
  own corner, the one under the pointer in the blue (`src/anatomy.ts`): the docs' anatomy
  picture. A part with no element, or not shown just then,
  is named under the picture. Write the demo so that pressing its first control opens what it
  opens; where nothing on that control says it opens something (no `aria-haspopup`, no
  `aria-expanded`), add the demo to `PRESSED` in `anatomy.ts` with what a reader presses. Every
  outline is concentric with its part, corner for corner (a pill's corner is half its height),
  and with a rounded box lying on its edge. The picture is drawn as large as the frame has room for beside the names (the
  demos are sized in `rem`, so the root's font size scales them), a part that holds others is
  outlined further out than they are, one of a repeated part is outlined at rest, and the page
  tells the frame how tall the picture is, so the docs' figure is that tall and no taller.
- **A wire never runs through what it does not name**: a part, a control or a line of text beside
  the part (a button between two others, a link inside a sentence), another name, or along another
  wire or an outline. It goes straight in at the part's side where that is clear, from either
  side; else it leaves the part's top or foot and runs along the gap there. Its dot is on the
  outline, on the straight of the edge where there is one. Of a repeated part it goes to the
  first one it reaches cleanly, and that one is outlined at rest. The names of a side are placed
  together, so their wires run in in the same order, a little apart, and none crosses another; a
  name too long for its side stands above or below the demo, its wire leaving it from its foot or
  its top, and where even that leaves a name no room, the demo is drawn smaller (not below 0.6 of
  its size). Only where nothing else is clear do two wires cross, square on.
- **A part the frame's bottom edge holds** (a toast in its corner, a drawer) is drawn at that
  edge, and the picture is only as tall as the demo and that part together, with the list of what
  is not in the picture between them.
