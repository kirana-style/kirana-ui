# Porting from Tailwind

## The shift in point of view

Tailwind is a **vocabulary of classes** resolved by the cascade. Kirana is a
**compiler over typed objects** that merges them into a table and orders the
result with one documented ladder. Four consequences follow, and nearly every
porting mistake traces back to one of them.

```mermaid
flowchart LR
    subgraph tw["Tailwind thinking"]
        T1["add a class"]
        T2["cascade & specificity decide"]
        T3["cn() deletes conflicts"]
        T4["reach into children with [&_x]"]
    end
    subgraph kx["Kirana thinking"]
        S1["set a property"]
        S2["the ladder decides,<br/>kirana-style trace explains it"]
        S3["a later entry replaces the entry<br/>with the same longhand + conditions"]
        S4["hand a value down,<br/>or let the child decide"]
    end
    T1 --> S1
    T2 --> S2
    T3 --> S3
    T4 --> S4
```

1. **A style is a property, not a class.** You set the property, and the last
   style to set that longhand under the same conditions owns it.
2. **Precedence is the ladder, not order or specificity.** More conditions win;
   then attribute > pseudo-class > relation > at-rule; then a larger `min-width`,
   a stronger pseudo-class; then the declaration that set fewer longhands.
   `kirana-style trace src/file.tsx:42 paddingTop` shows why a value won.
3. **Merging is per entry.** A later `borderColor: x` replaces only the base
   entry; the `:hover` and `:focus` entries of the earlier style survive. `null`
   removes on purpose.
4. **Prefer not to style what you do not render.** `select.descendant` exists,
   but a named hand-off (`ctx.iconSize`) or a relation is the better contract.

## The mapping table

The governing syntax rule: pseudo-classes, attribute selectors, relation reads
and at-rules nest **inside a property value**. Only pseudo-_elements_ and
`select.*` targets are top-level keys. A condition written at the top level is the
`unknown-condition` error.

| Tailwind                             | Here                                                                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `bg-red-500`                         | `backgroundColor: color.red[500]`                                                                                                    |
| `bg-primary`                         | `backgroundColor: theme.primary`                                                                                                     |
| `bg-primary/80`                      | `backgroundColor: alpha.primary80`                                                                                                   |
| `p-4`, `gap-2`                       | `padding: space[4]`, `gap: space[2]`                                                                                                 |
| `rounded-lg`                         | `borderRadius: radius.lg`                                                                                                            |
| `rounded-l-md`, `rounded-r-md`       | the logical corners: `borderStartStartRadius` and `borderEndStartRadius`, `borderStartEndRadius` and `borderEndEndRadius`            |
| `border-l`, `border-l-0`             | `borderInlineStartWidth`: a joined group's shared border and outer corners follow the page's direction                               |
| `text-sm`                            | `fontSize: fontSize.sm` **and** `lineHeight: lineHeight.sm`                                                                          |
| `text-[0.8rem]`                      | `fontSize: fontSizeOf("0.8rem")`: a size between the steps, on the type scale like them, never the bare length                       |
| `p-4 md:p-6 lg:p-12`                 | `padding: { base: space[4], [breakpoint.md]: space[6], [breakpoint.lg]: space[12] }`                                                 |
| `dark:bg-card`                       | nothing — the token is `light-dark()`; if structural, a `surface.*` token                                                            |
| `bg-muted dark:bg-background` once   | `` `light-dark(${theme.muted}, ${theme.background})` `` inline, or a `surface.*` token if it repeats                                 |
| `hover:`, `disabled:`                | `{ base: x, ":hover": y }`                                                                                                           |
| `data-[state=open]:`                 | `{ base: x, '[data-state="open"]': y }`                                                                                              |
| `aria-invalid:`                      | `{ base: x, '[aria-invalid="true"]': y }`                                                                                            |
| `aria-haspopup:active:`              | `{ '[aria-haspopup]:active': y }` — a compound key is one condition set                                                              |
| `placeholder:`                       | `"::placeholder": { … }` as a top-level key                                                                                          |
| `group-data-[state=open]:`           | `[fooMarker.within('[data-state="open"]')]`, anchor on the group                                                                     |
| `peer-disabled:`                     | `[fooMarker.after(":disabled")]`, anchor on the earlier sibling                                                                      |
| `has-[:focus-visible]:`              | `":has(:focus-visible)"`, no relation                                                                                                |
| `group-has-[:disabled]/field:`       | `[fieldMarker.within(":has(:disabled)")]`                                                                                            |
| `in-data-[slot=x]:`                  | `[xMarker.within('[data-slot="x"]')]`                                                                                                |
| `@container/name` + `@md/name:`      | `containerName` + `'@container name (min-width: …)'`                                                                                 |
| `[&_svg]:size-4` in a parent         | `ctx.iconSize` read by `Icon`; in the registry, `...controlIcons` on the control (any `svg` inside, sized)                           |
| `*:[a]:hover:text-x`                 | `[select.child("a:hover")]: { color: x }`; under `select.child("a")`, `:hover` is the parent's, written `&:hover` when that is meant |
| `style-vega:h-9`                     | `height: { base: …, [axes.style.vega]: space[9] }` in a registry style module                                                        |
| `data-open:`, `data-entering:`       | `...when(overlay.starting, x)` in the registry: every base's key (`core/states.ts`)                                                  |
| `animate-in fade-in-0`               | transitions against `data-starting-style`                                                                                            |
| `animate-spin`                       | `animationName` of a `keyframes()` in the style module (`spinner.styles.ts`)                                                         |
| `ring-3`                             | `boxShadow: "0 0 0 3px …"` (a control's: `focusRing` in `styles/control.ts`)                                                         |
| `transition-colors`                  | longhands + `duration[150]` + `easing.inOut`                                                                                         |
| `transition-all` on a moved element  | name the property you animate — `translate`, not `transform`. What that costs in fidelity: `docs/workflows.md`                       |
| `sr-only`                            | `visuallyHidden` (`styles/visually-hidden.styles.ts`)                                                                                |
| `no-scrollbar`                       | `scrollbarWidth: "none"` + `"::-webkit-scrollbar"`                                                                                   |
| `line-clamp-2`                       | the four `-webkit-box` properties                                                                                                    |
| `className={cn(a, b)}` on an element | `sx={[a, b]}`                                                                                                                        |
| `className` on a Base UI part        | `{...styleProps(a, b, sx)}`                                                                                                          |
| `cva(…)`                             | Kirana's `recipe()` in the style module, with compound variants and slots                                                            |
| `!important`                         | nothing — reorder the `sx` array, or nest the condition that must win                                                                |
| `[class*='size-']`                   | nothing — class names are hashed. Use an explicit prop                                                                               |

### Defaults worth memorising

Tailwind's bare `transition-*` utilities imply `150ms` and
`cubic-bezier(0.4, 0, 0.2, 1)`. That curve is `easing.inOut` here, **not**
`easing.out`. An unadorned `transition-colors` ports to:

```ts
transitionProperty: "color, background-color",
transitionDuration: duration[150],
transitionTimingFunction: easing.inOut,
```

Tailwind's font-size utilities set a **paired line-height**. `fontSize` alone
leaves text on the document's 1.5, which is about a pixel taller per line and
shifts every box around it.

**`kirana-style migrate tailwind` writes the sizes its grammar names.** With
`@kirana-style/preset-scales/preset` alone, `text-sm` is the preset's
`fontSize.sm`, a constant no theme rescales: point the grammar's `fontSize` at
the type scale, as `vp run upstream`'s drafts do:

```ts
utilities: {
  scales: {
    fontSize: [
      { module: "./core/scales.ts", export: "fontSize", arbitrary: "fontSizeOf" },
    ],
  },
},
```

`arbitrary` names the function a bracketed size goes through, so
`text-[0.65rem]` comes out as `fontSizeOf("0.65rem")`. Every bracketed size goes
through it, one in `em` too: write that one bare (`"0.9em"`), since the size it
is relative to is on the scale already.

**Read the custom variants before trusting a data attribute.** shadcn defines
`data-open:`, `data-selected:` and friends in its own stylesheet, and they are
not all presence checks. `data-selected:` means `[data-selected="true"]`,
because cmdk writes `"true"` or `"false"` on every row. Base UI adds and removes
its attributes instead, so presence selectors are right there.

**`cn` deleted classes, and the deletion was part of the design.** When a
component wrote `text-sm` and a variant added `text-[0.8rem]`, `cn` dropped
`text-sm` entirely, line-height included. Kirana merges per longhand, so the
base's line-height survives. Restate what the deletion removed, usually as
`inherit`. Compare computed values to catch these; the class string will not
show it.

A few smaller translations that are easy to get slightly wrong:

| Tailwind                       | Correct port                                                                                                         | Not                                                                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `top-1/3`                      | `calc(100% / 3)`                                                                                                     | `33%`, which is 3px off on a 900px viewport                                                                                       |
| `left-1/2 -translate-x-1/2`    | `left: "50%"` with `translate: "-50% …"`, in both directions                                                         | `insetInlineStart: "50%"`. `translate` is physical, so in right-to-left text the element lands a whole width off centre           |
| `shadow-md ring-1`             | ring layer first, then `shadow.md`                                                                                   | shadow first. Tailwind emits ring before shadow, and the first layer paints on top                                                |
| `animate-accordion-down`       | `keyframes()` with `"ease-out"`                                                                                      | a transition, or `easing.out`. `tw-animate-css` uses the CSS `ease-out` keyword                                                   |
| `p-0` on an icon button        | the longhands the button sets (`paddingInlineStart`, `paddingInlineEnd`, …)                                          | `padding: 0`, which sets the physical longhands beside the button's logical ones                                                  |
| padding on a `span`            | add `display: "block"`                                                                                               | vertical padding on an inline box, which does not grow the line                                                                   |
| `backdrop-blur-xs`             | `` `blur(${blur.xs})` ``                                                                                             | a guessed pixel value. The scale is `blur` from `@kirana-style/preset-scales`                                                     |
| `animate-in duration-100`      | a transition at `duration[100]`, `easing.ease`                                                                       | Tailwind's transition defaults. `tw-animate-css` uses the CSS `ease` keyword                                                      |
| `calc(1.25 / 0.875)`           | the rounded-up ratio in `lineHeight`                                                                                 | the expression, which the minifier rounds down to 1/64px short                                                                    |
| text in a fixed-height control | each run of text wrapped in an element with `textBox: "trim-both cap alphabetic"`; white space alone stays bare text | a centred line box. Inter's capitals sit up to 3px high once the baseline snaps, and by a different amount per sub-pixel position |

## The four patterns that do not translate directly

```mermaid
flowchart TD
    Q{"What is the Tailwind rule doing?"}
    Q -->|"styling a descendant<br/>[&_svg] · *:[svg] · [&>input]"| A["hand a value down<br/>core/context.ts"]
    Q -->|"reading an ancestor or sibling<br/>group-* · peer-* · has-*"| B["relation + within / after / before"]
    Q -->|"positioning among siblings<br/>:last-child · ~"| C["let the child decide<br/>from its own position"]
    Q -->|"third-party markup<br/>library classes"| D["scoped plain CSS<br/>styles/reset.css, last resort"]
```

**1. Descendant selectors.** `[&_svg:not([class*='size-'])]:size-4` runs through
upstream's components. Where the child is ours, a value handed down is the
better contract: the child reads a context token (`ctx.iconSize`, as the site's
chrome `Icon` does) that the parent sets. `select.descendant` can express the
selector half (and contextual styles always lose to the child's own), but the
`[class*='size-']` half never works with hashed names. The registry's controls do
size their `svg`s from outside (`controlIcons`, `[select.descendant("svg")]` at
`ctx.iconSize`): installed, their icons are the project's icon library's
components, which read no token, and the guard is not needed, since the
contextual style loses to any size the icon gives itself.

**2. Parent-driven child styling.** Upstream's `ButtonGroup` styles its
children's corners from the parent. Inverted: each child decides its own corners
from its own position.

**3. Position among injected siblings.** Base UI injects focus-guard elements
while a popup is open, so `:last-child` silently stops matching. Use
`:not(:has(~ [data-slot]))` — "last real control" — which is what the Tailwind
original matched on.

**4. Markup the component does not own.** A Field lays out whatever children it is
handed; an alert description holds the caller's links and paragraphs. Reach them
from the part with `select.child` or `select.descendant` (they have no style of
their own to lose to), and keep plain CSS for what no handle can write, scoped by
`data-slot` (the registry's `reset.css`, `typeset.css`).

## Pitfalls

Ordered by how much time each one cost.

### Components from installed packages do not read `sx`

`<Menu.Popup sx={styles.popup} />` compiles, and Base UI drops the prop: the popup
renders unstyled. The compiler reports `sx-on-external-component`. Spread the
props instead: `<Menu.Popup {...styleProps(styles.popup, sx)} />`. Import
`props` under the name `styleProps`, because components name their rest parameter
`props`.

### The anchor goes on the element whose state is read

`fooMarker.within(sel)` compiles to `.k…:where(.kr…<sel> *)`: the anchor is the
**ancestor** whose state `sel` describes. `after` reads an earlier sibling,
`before` a later one. Applying the anchor to the element being styled is the
`relation-placement` error when both sit in one JSX tree; across components the
compiler cannot prove placement, so check it in the browser. An anchor passed
through a component's `sx` counts as applied.

Use the form that matches the question:

```ts
// has-data-[icon=inline-end]:pe-2 — "do I contain it"
paddingInlineEnd: { base: space["2.5"], ':has([data-icon="inline-end"])': space[2] },

// group-has-data-[slot=item-description]/item:self-start — "does my ancestor contain it"
alignSelf: { [itemMarker.within(':has([data-slot="item-description"])')]: "flex-start" },
```

### Attribute keys outrank `:hover`

The ladder ranks attribute conditions above pseudo-classes, while Tailwind's
stacked `dark:hover:` out-specifies `aria-expanded:`. When the original lets a
stacked variant win, nest it inside the condition it beats — two conditions beat
one — as the outline button does with hover inside its open state:

```ts
backgroundColor: {
  base: surface.outlineBackground,
  ":hover": surface.outlineHover,
  '[aria-expanded="true"]': { base: surface.outlineExpanded, ":hover": surface.outlineHover },
},
```

Two conditions of the same class that can match together (`[data-starting-style]`
and `[data-ending-style]`) tie on the ladder; the compiler warns with
`ambiguous-precedence`. Nest the one that should win inside the other, or, when
the library guarantees they never match at once, declare the pair in
`registry/core/kirana.ts`. Pairs that set the same value, or that selectors
prove exclusive (`X` and `:not(X)`), do not warn.

### Logical and physical longhands are different entries

Button sets `paddingInline` plus conditional `paddingInlineStart` and
`paddingInlineEnd`. A style that zeroes a button's padding must name those
logical longhands: `padding: 0` is one atom covering `paddingTop`…`paddingLeft`,
the physical sides, which sit beside the logical ones instead of replacing them
(the compiler warns with `mixed-logical-physical`). Before writing a shorthand over a component's style,
look at which longhands it set.

An axis shorthand keeps to its logical sides: Card sets
`paddingTop` and `paddingBottom`, and `paddingBlock: { "*": null, base: 0 }` on
a Card leaves Card's 16px in place, where `padding: { "*": null, base: 0 }`
removes them. Name the longhands the component sets (`paddingTop`,
`paddingBottom`), each with `"*": null`.

### Upstream's utilities outrank every style's class

Upstream's styles are classes (`cn-sidebar-menu-button`) in a layer under the
utilities, so a block's `md:p-0` or `bg-background` beat the component's value in
every style. Here a style's value sits under that style's condition (`[maia]: …`),
which ranks above a plain entry. Give the entries again under every style with
`inEveryStyle` (`registry/core/axes.ts`):

```ts
import { inEveryStyle } from "@/lib/kirana/axes"

// `bg-background` on an Input, over its own fill in every style.
const field = css({ backgroundColor: inEveryStyle({ base: theme.background }) })
```

States go in the same object (`{ base: "transparent", ":hover": … }`), so they
outrank the style's base too. A context token a component sets per style
(`calendarCtx.cellSize`) takes `{ "*": null, base: … }` instead. Check a block in
every style, not only Nova: `vp run conformance -- --pages <block> --styles all`.

A Tailwind `text-*` utility keeps a `leading-*` the element already set (it is a
ratio, `--tw-leading`) and brings its own line height otherwise. Where a style's
part sets `leading-snug` and another's sets none (a card title, an item title),
the line height follows that per style.

A `px-*` in `sx` also replaces a Button's icon-side padding, which in Tailwind
was a `has-*` variant that outranked the caller's utility and survived. Restate
it: `{ base: space["2.5"], ':has([data-icon="inline-start"])': space[2] }`.

### `null` removes; omitting keeps

`{ base: null }` removes an earlier style's base value; `prop: null` removes every
entry of the property. Omitting `base` keeps what an earlier style set. StyleX's
`default: null` means "no base here"; carried over as `base: null` it erases a
real value. Write nothing when you mean nothing.

### Token defaults are evaluated on `:root`

A variable token's default that reads a variable a library sets further down,
such as `var(--nested-drawers)` or `var(--toast-index)`, is invalid on `:root`. An
invalid custom property then poisons every value composed from it, so the whole
`transform` silently computes to `none`. Keep defaults inert and assign the real
formula on the element that owns the library's variables:
`css({ [toastCtx.scale]: "calc(…var(--toast-index)…)" })`.

### Styling the element a part renders as

Base UI merges a part's `className` with its `render` element's by concatenating
strings. If both carry atomic classes for the same property, the cascade picks a
winner and the compiler's merge never runs. Pass the part's styles as `sx` to the
rendered component instead, as the registry's Toast does for its action and close
buttons (`render={<Button variant="outline" size="sm" sx={[styles.action, sx]} />}`).

The reverse fails more quietly. One of our components used as the `render`
element — `render={<Label />}` — takes `sx`, not `className`, so the classes the
outer part hands it are dropped. Compose the other way round: the unstyled
primitive renders the styled component, or render a plain element.

### Animate the property you actually set

`translate`, `scale` and `rotate` are separate animatable properties.
`transitionProperty: "transform"` does not cover them — the element jumps instead
of easing.

### shadcn examples still speak Radix

shadcn/ui's examples and blocks were written against Radix attributes, and some
of them survive in its Base UI copies, where they never match:
`data-[state=open]` and `data-open` on a collapsible trigger (Base UI marks it
`data-panel-open`), `data-open` on a menu trigger (`data-popup-open`),
`data-[state=on]` on a toggle (`aria-pressed`). Port the intent with the
attribute Base UI renders, and fix the Tailwind original to match, so the
comparison sees the same behaviour on both sides.

### Markup and variables blocks bring with them

- **An inline brand logo** (`<svg>` in a "Login with Google" button) is sized by
  the button's `[&_svg]:size-4`. Give it `width: ctx.iconSize` and
  `height: ctx.iconSize`. A registry control (`controlIcons`) sizes it already.
- **`style={{ "--sidebar-width": … }}`** on a SidebarProvider sets Tailwind's
  variable. The width is `sidebarCtx.width`, a hashed name, so set it in `sx`:
  `css({ [sidebarCtx.width]: "20rem" })`. The same goes for `--cell-size`
  (`calendarCtx.cellSize`).

### Pseudo-elements with a state or a direction

`hover:after:bg-x` is a condition inside the pseudo-element's own property:

```ts
"::after": {
  backgroundColor: { ":hover": theme.sidebarBorder },
}
```

That compiles to `.k…:where(:hover)::after`. A relation or attribute condition
works the same way. When the original sets a pseudo-element's position per
direction — `data-[swipe-direction=up]:after:bottom-full`,
`data-[swipe-direction=left]:after:end-full` — keep every direction: the
drawer's bleed placed after the popup for all four leaves a 48px strip beside a
top or left drawer.

### Wrappers must keep the original's default props

A component that wraps another often changed its defaults, not just its classes:
`MenubarContent` passes `align="start" alignOffset={-4} sideOffset={8}` and a
wider `min-w-36` to the dropdown it wraps. Read the function signature, not just
`className`.

The reverse matters as much: a prop the wrapper destructures for its own styling
must still reach the primitive when the primitive uses it: a `Tabs` or
`ToggleGroup` that takes `orientation` to write `data-orientation` and never
passes it on leaves Base UI's vertical group horizontal.

And prefer the attribute the library already writes to a prop of your own:
condition on `aria-orientation`, `data-orientation`, `data-side`.

### Utilities that do less than their name

- `shadow-none` clears only the drop shadow. A Card keeps its `ring-1`, so do
  not translate it to `boxShadow: "none"`.
- `border` sets a width and inherits the style. On an `Empty`, which is
  `border-dashed`, it draws a dashed line: add widths only.
- `border-b` on a `CardHeader` (`border-t` on a `CardFooter`) also pads it:
  the card's own `[.border-b]:pb-(--card-spacing)` reads the class, which a
  Kirana style cannot. Write the padding with the border,
  `paddingBlockEnd: cardCtx.spacing` (`paddingBlockStart` on the footer), and
  the border's colour, `theme.border`, which the reset does not give.
- `data-open`, `data-closed`, `data-checked`, `data-unchecked`, `data-selected`,
  `data-disabled`, `data-active`, `data-horizontal` and `data-vertical` are
  shadcn's custom variants (`shadcn-tailwind.css` in the original), not
  attribute-presence checks. `data-horizontal` is
  `[data-orientation="horizontal"]`. Look the variant up before translating it.
- `group-has-*` asks whether the group **contains** a match, never the group
  itself: `fieldMarker.within(':has([data-orientation="horizontal"])')`.
- `[&>a]:underline` on a description part styles links the caller writes into
  it: `[select.descendant("a")]` on the part (`alert.styles.ts`).
- `*:[div:not([class*='w-'])]:w-full` skips any child whose class _contains_
  `w-` — `max-w-*`, and `overflow-hidden` too. Check which children it really
  reached before reproducing it.

## The process

```mermaid
flowchart TD
    S["Take the Tailwind component"] --> A["Sort every class:<br/>self · ancestor · descendant · sibling"]
    A --> B["Self → conditions nested in property values"]
    A --> C["Ancestor / sibling → relation + within / after"]
    A --> D["Descendant → invert, or hand a value down"]
    B & C & D --> E["cva → Kirana's recipe()"]
    E --> F["className → sx on elements,<br/>styleProps on library parts, sx last"]
    F --> G["an icon → IconPlaceholder, named in every library"]
    G --> H["vp run check && vp run build"]
    H --> I["Compare computed styles<br/>against the original"]
```

The last step is not optional. Screenshots miss about a pixel of line-height, a
wrong easing curve, and a variant that quietly dropped a state.
[workflows.md](workflows.md) has the method.
