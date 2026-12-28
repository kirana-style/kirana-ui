# Architecture

## The shape of it

```mermaid
flowchart TD
    subgraph L1["Scales (registry/core/scales.ts)"]
        A["plain constants and @kirana-style/preset-scales<br/>space[4] · lineHeight.sm · breakpoint.md<br/><i>inlined, emit no CSS</i>"]
    end
    subgraph L2["Design tokens (registry/core/tokens.ts, the colour axes' modules, root.ts)"]
        B["defineTokens(…, { variable: true })<br/>theme · alpha · surface · radius · font · fontSize"]
        C["light-dark() values, each design's under its attributes on &lt;html&gt;<br/><i>color-scheme picks the half</i>"]
    end
    subgraph L3["Conditions (registry/core/axes.ts, states.ts, context.ts)"]
        D["the ui relation on &lt;html&gt;<br/><i>axes.style.* · axes.mode.*</i>"]
        E["when() for every base's state · relation()<br/><i>data-* · group-* · peer-*</i>"]
        F["context tokens<br/><i>parent → child handoff</i>"]
    end
    subgraph L4["Style modules (registry/styles)"]
        G["one per component, every style in it<br/><i>Nova the base value, the others axes.style.* overrides</i>"]
        H["shared chrome<br/>control · overlay · menu · check"]
    end
    subgraph L5["Markup (registry/bases)"]
        J["per framework and base, no style values<br/>components · blocks · examples"]
    end

    A --> B --> C
    A --> G
    C --> G
    D --> G
    E --> G
    F --> G
    H --> G
    G --> J
    J --> K["Kirana compiler<br/>(@kirana-style/vite)"]
    K --> L["one layered atomic stylesheet<br/>+ class strings in the modules"]
```

Kirana is the styling compiler, installed from npm (`@kirana-style/*`); its
source, specification and decision log are in the
[kirana repository](https://github.com/kirana-style/kirana/blob/main/README.md) (`spec/`). This document covers the design
system built on it.

## Why each layer is the way it is

### Primitives are constants, not variables

The full Tailwind palette is 288 colours. As custom properties that is dead
weight on every page. A plain constant is inlined wherever a style uses it and
emits nothing, so the entire Tailwind vocabulary costs zero bytes until something
references it.

Kirana decides a token's representation from its definition alone
([tokens, themes and presets](https://github.com/kirana-style/kirana/blob/main/spec/07-tokens-themes-presets.md)):

| Written                                          | Compiles to                                            |
| ------------------------------------------------ | ------------------------------------------------------ |
| `export const spacing = { 4: "1rem" } as const`  | the literal, inlined                                   |
| `defineTokens("space", { 4: "1rem" })`           | the literal, inlined (a typed, namespaced token group) |
| `defineTokens("theme", {…}, { variable: true })` | one custom property per token on `:root`               |

The rule that falls out:

> **`variable: true` only for values something must reassign: a theme, a parent
> handing a value to a child, or a derived token that must stay unresolved.
> Everything else is a constant.**

Spacing, blur and shadows re-export `@kirana-style/preset-scales`, the Tailwind-compatible
scale package generated from Tailwind's own `theme.css`. `scales.ts` keeps this design
system's own values beside them (rounded line-height ratios, shadcn's `3xl` breakpoint).

The text sizes are the one scale that is variable. A family with a smaller x-height than
Inter's reads smaller at the same size, and a project must be able to answer that with one
value rather than by editing every installed module. So `fontSize` is a group of variable
tokens in `tokens.ts`, each of Tailwind's steps a `calc()` over `font.scale`
(`calc(0.875rem * var(--…))`), and `scales.ts` re-exports it where the styles have always
read it; a size between the steps is `fontSizeOf("0.8rem")`, the same product written in
place. At the default scale of 1 every size computes to the constant it replaces, so the
components still measure as shadcn/ui's. A theme of `font` (a project's `lib/brand.ts` on
`<html>`) or an assignment of `font.scale` on a section declares the steps again there, as
it does the corners derived from `radiusBase`, and every text inside follows. Line heights
stay constants: they are ratios, and follow the size. The cost is a dozen declarations on
`:root` and a `var()` in each font-size atom; the alternative, a `calc()` written into every
atom, read worse in an installed module and weighed more.

### Semantic tokens come in three groups

```mermaid
flowchart LR
    theme["<b>theme</b><br/>the shadcn palette<br/>background · primary · destructive"]
    alpha["<b>alpha</b><br/>translucent derivatives<br/>primary80 · ring50"]
    surface["<b>surface</b><br/>component intent<br/>control · outlineBorder · page"]
    theme -->|color-mix over| alpha
    theme --> surface
    alpha --> surface
```

**`theme`** is the shadcn palette, one-for-one with shadcn/ui's `--background` set. It is
three groups of tokens joined in one object, one per colour axis (the base colour's, the
theme's, the chart colour's), since the menu accent's `bold` gives the base colour's `accent`
the theme's `primary`. A group whose tokens read each other needs Kirana 0.4.12, and this
module is installed into projects on earlier releases. `font` is joined the same way, its
`heading` reading `sans`.

**`alpha`** replaces Tailwind's `bg-primary/80` slash syntax. Each entry is a
`color-mix` over a `theme` variable rather than a baked colour, so it follows the
mode. Only the combinations actually used are defined — adding an opacity is a
design decision, not something to do inline.

**`surface`** is the reason there is no `dark:` variant anywhere in the codebase.
See below.

### Light and dark are one value, not three themes

Every colour token is written once, as `light-dark(<light>, <dark>)`:

```ts
export const theme = defineTokens(
  "theme",
  { background: "light-dark(oklch(1 0 0), oklch(0.145 0 0))" /* … */ },
  { variable: true }
)
```

The mode is the root element's `color-scheme`, set from ThemeProvider's mode
through Kirana's `mode` handles:

```mermaid
flowchart LR
    M{"mode"} -->|"mode.system"| S["color-scheme: light dark<br/><i>follows the OS, no JS</i>"]
    M -->|"mode.light"| L["color-scheme: light<br/>+ km-light class"]
    M -->|"mode.dark"| D["color-scheme: dark<br/>+ km-dark class"]
    S & L & D --> V["every light-dark() token<br/>resolves where it is used"]
```

`light-dark()` and `color-mix()` stay unresolved inside the custom property and
are computed on the element that uses them, against that element's
`color-scheme`, so derived tokens follow the mode for free.

It goes on `<html>`, not `<body>`. The root element's scheme is what the browser
uses for the page's own scrollbars and canvas; with the scheme on the body, an
iframe gets light scrollbars in dark mode and an opaque light backdrop.

`light-dark()` takes only colours. A value that is not one (a blend mode, a
size, a `background-clip`) is written under the system's scheme, `DARK_SCHEME`,
and the mode the page chose, `axes.mode`, which reads `data-mode` on `<html>`
(both in `registry/core/axes.ts`). The avatar's ring is one:

```ts
mixBlendMode: {
  base: "darken",
  [DARK_SCHEME]: { base: "lighten", [axes.mode.light]: "darken" },
  [axes.mode.dark]: "lighten",
},
```

The cost is a browser floor: `light-dark()` needs Chrome 123, Safari 17.5 and
Firefox 120. That is Kirana's default target floor, so the output stays native.

### `surface` exists because `dark:` was doing two different jobs

shadcn used `dark:` for more than swapping a colour. A form control is
_transparent_ in light mode and a _translucent fill_ in dark. An outline button
borrows `border` in light and `input` in dark. Those are structural differences:
re-pointing the palette underneath cannot express them. So each one became a
named token with two values:

```mermaid
flowchart LR
    subgraph before["Tailwind"]
        X["bg-transparent<br/>dark:bg-input/30"]
    end
    subgraph after["Kirana"]
        Y["backgroundColor:<br/>surface.control"]
        Z["core/tokens.ts<br/>light-dark(transparent,<br/>alpha.input30)"]
        Y -.-> Z
    end
    before ==> after
```

The component says what it means, and the light/dark decision lives in one
reviewable value instead of being reconstructed from `dark:` utilities at forty
call sites.

### Contextual relationships go through relations

Tailwind's `group-*`, `peer-*` and `in-*` became Kirana relations. A relation is
the direct analogue of the `group` class, and a named relation of `group/name`.
Plain `has-*` needs none: it is a `":has(…)"` key.

```mermaid
flowchart TD
    P["parent<br/>sx={[cardMarker.anchor, …]}"]
    C["child<br/>opacity: { base: 0.5,<br/>[cardMarker.within('[data-state=open]')]: 1 }"]
    P -->|"compiles to .k…:where(.kr…[data-state='open'] *)"| C
```

| Tailwind           | Kirana                           | Anchor sits on      |
| ------------------ | -------------------------------- | ------------------- |
| `group-*` / `in-*` | `rel.within(sel)`                | the ancestor        |
| `peer-*`           | `rel.after(sel)`                 | the earlier sibling |
| (reversed peer)    | `rel.before(sel)`                | the later sibling   |
| `has-*`            | a `":has(sel)"` key, no relation | —                   |
| `group-has-*`      | `rel.within(":has(sel)")`        | the ancestor        |

**The anchor always sits on the element whose state is read.** The compiler
checks it: a read whose anchor is applied nowhere is `relation-without-anchor`, an
anchor nobody reads is `relation-unused`, and in one JSX tree a `within` reader
with the anchor beside it rather than above it is `relation-placement`.

### Contextual styles lose to own styles

A parent can style a descendant with `select.descendant("svg")`. Those rules live
in a lower layer than every element's own styles, so a child's own style always
wins — which is what Tailwind's `[&_svg:not([class*='size-'])]` guard was faking.
Handing a value down is the better contract where the reader is ours (the site's
chrome `Icon` reads `ctx.iconSize`): a named token rather than a selector reaching
into markup. The registry's controls cannot rely on it: once installed, a control's icons are the project's
own icon library's components, which shadcn/ui's CLI puts in place of the
placeholder, or icons the project adds itself, and none of them reads a token. So
each registry control sets `ctx.iconSize` and sizes every `svg` inside it to it
(`controlIcons` in `registry/styles/control.ts`). Controls nest, a button in a
menu row: each sets the variable and every one sizes its `svg`s to it, so an icon
takes the nearest control's size.

## Merging and precedence

Kirana merges styles into a table keyed by **(target, longhand, condition set)**.
A single-component box shorthand (`padding: space[4]`, `gap`, `borderColor`)
stays one CSS rule — a _shorthand atom_ — but merges as if it were its
longhands: a later `paddingTop` still overrides one side, and removing a side
keeps the others ([shorthand atoms](https://github.com/kirana-style/kirana/blob/main/packages/kirana/design-notes/shorthand-atoms.md)). A later
style replaces only the entries it names:

| Written later                         | Effect                                                   |
| ------------------------------------- | -------------------------------------------------------- |
| `borderColor: x`                      | replaces the base entry; `:hover`, `:focus` entries stay |
| `borderColor: { ":hover": x }`        | replaces that entry only                                 |
| `borderColor: { base: null }`         | removes the base entry                                   |
| `borderColor: null`                   | removes every entry of the property                      |
| `borderColor: { "*": null, base: x }` | removes the rest, keeps only what is listed              |

Removing a whole box removes its logical sides too: `padding: { "*": null, base: "0" }`
over a Card that set `paddingBlock`, or an Item that set `paddingInline`, leaves `0` on
every side, as upstream's `p-0` does.

When two entries can match one element, one global ladder decides: more
conditions win; then attribute > pseudo-class > relation > at-rule; then order
within a class (a larger `min-width` wins, `:disabled` beats `:hover`); then the
declaration that set fewer longhands.
`kirana-style trace <file>:<line> <property>` prints the entries and the step that
ordered each pair. Every rule has specificity (0,1,0) and lives in a cascade
layer, so nothing depends on insertion order or selector weight.

## What came from where

| Idea                                                                 | Source                          |
| -------------------------------------------------------------------- | ------------------------------- |
| Token names, scales, breakpoints, the whole vocabulary               | Tailwind                        |
| Semantic token names (`primary`, `muted`, `destructive`, `sidebar*`) | shadcn                          |
| Component structure, variant names, `data-slot` convention           | shadcn                          |
| Primitive / semantic token split, recipes as a concept               | Panda                           |
| Atomic compilation, `sx`, typed style objects                        | StyleX, carried into Kirana     |
| Merge table, ladder, relations with validation, the compiler itself  | Kirana                          |
| `surface` intent tokens                                              | this project, forced by `dark:` |

## Decisions worth knowing about

**Everything takes `sx`, not `className`.** Under Tailwind every component took
`className` and merged with `cn`, which had to understand Tailwind's utility
families. Kirana merges by longhand and condition, so a caller's override is
unambiguous. The one name covers both kinds of element:

| Written                                        | What happens                                                                                                                 |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `<div sx={[styles.a, sx]} />`                  | Compiled to `className` (and `style` for runtime values), merged with the element's own `className`, `style` and spreads     |
| `<Button sx={styles.a} />`                     | A plain prop the component forwards to its root                                                                              |
| `<Menu.Popup {...styleProps(styles.a, sx)} />` | For components from installed packages, which do not know `sx`. Writing `sx` there is the `sx-on-external-component` warning |

`sx` compiles in any module; nothing has to be imported for it.

**The global stylesheet names no tokens.** `registry/styles/reset.css` is a structural
reset plus a few rules for markup no component owns. Kirana hashes
its variable names, so there is nothing stable for plain CSS to reference;
anything theme-dependent is applied with `sx` starting at `<html>`, and where a
global rule needs a colour, the component hands it down as a plain custom
property. The registry's `typeset.css` is the same shape: plain CSS for rendered
markdown, whose rules reach every descendant of a `typeset` container by
combinators no Kirana handle writes, in a `typeset` layer under every Kirana
rule, reading `--typeset-*` variables that the `typeset` handle sets from the
tokens on the container. Tailwind's reset gave every element `border-color: var(--border)`; that
implicit default is deliberately gone.

**One package, internal layers.** Token and relation identities hash from the
package name plus the namespace and key, never the file path, so files can move
freely. The same group name in two packages is two sets of properties, which
`kirana-style export` tells apart by package.

**The design system is a set of attributes on `<html>`.** It is `registry/core`
(the registry's README has the details). Every customization axis is an
attribute (`data-style`, `data-base-color`, `data-theme`, `data-radius` …), and
every value of every axis is compiled into the stylesheet ahead of time, so
choosing a design changes attributes and never writes CSS: Kirana makes no rules
at runtime. Colours, fonts and the radius are variable tokens with each design's
values under conditions on `<html>`, their `when` (`defineTokens(…, { when })`),
which Kirana declares with the tokens, below every theme: a theme of them, a
project's own `lib/brand.ts` among them, wins on `<html>` itself and so on the
whole page. The visual styles are conditions components read through
a relation anchored there. It replaces shadcn/ui's approach of a `<style>` element
of custom properties and a class per style on `<body>`. What a project installs is
the same code with one design flattened into it.

**A page gets its design from an inline script, before the first paint.** The
site's pages are static files; one script, first in `<head>` beside the colour
mode's, reads the design from the URL's `?preset=` (and upstream's axis
parameters) or the saved cookie and writes the attributes on `<html>`, so no
frame shows the default design first, as a script loaded later would. It costs
about 1 ms of script and 2 KB gzip per page, and no server work. Rewriting each
page on the Worker with `HTMLRewriter` would paint as early and work without
JavaScript, but would make every page view a Worker request, where static files
are free and unlimited. The React preview pages are static files this way:
prerendered in the default design, with a script bundled on its own at build
time (the preset decoder and its lists, 1.9 KB gzip) and written inline first in
`<head>`. The site's pages run the same script (`registry/core/design-script.ts`, after the
colour mode's), and it reads the reader's saved design (the `kui-preset` cookie)
when the URL names none: a page opened with no JavaScript run yet is already in
the saved design.

**The React previews are an app of their own.** `apps/preview-react` builds every
React item's page into the site's static files, at the same
`/preview/react/<base>/<item>`, as each other framework's preview app does. Kirana
compiles an app into one stylesheet, so a preview page inside the site made every
page of the site carry every component's rules: apart, the site's sheet holds
what its own pages draw, and every preview frame loads the same cached sheet of
its own. Each page is prerendered by a server build of the app
(`src/server.tsx`) into the client's `index.html`, with
`registry/core/preview-script.ts` inline, which writes the design and the colour
mode (`?theme=`, else the site's cookie) on `<html>`. The client loads the
item's chunk before it hydrates, and switches to the URL's design in a
transition: React then never meets a part still waiting for its code, which it
would replace with nothing until the code came, so the prerendered item stays on
screen from the first paint.

**A component's look is a style module, written once for every style and every
base.** `registry/styles/<component>.styles.ts` holds the `css()` handles a
component's parts use, separate from the component, which is written per
framework and base. Nova, the default style, is the base value of each property;
the seven others (Vega, Lyra, Maia, Mira, Luma, Rhea and Sera) add an
`axes.style.*` entry only where they differ. Where the
base value has a state or a breakpoint entry and a style's differs, the style
restates the entry under its own condition: a pseudo-class or an attribute outranks
a relation read, so the Nova entry would otherwise win in that state. States are
written once for every base with `when(state, value)` (`registry/core/states.ts`),
which spreads Base UI's, React Aria's and Ark UI's key for it; a component is built
on one base, so only that base's attributes ever appear on it, and
`registry/core/kirana.ts` tells Kirana so: one vocabulary per base in
`conditions.exclusiveAcross` (Base UI's `[data-starting-style]` and React Aria's
`[data-entering]` never meet), and a pair in `conditions.exclusive` for a key no
vocabulary names. An app that compiles the registry spreads both keys. A condition that needs two states, such as a side
during the first frame, nests one `when()` inside another, which pairs every
base's key with every other base's; Kirana leaves the pairs of two vocabularies
out of the stylesheet (`exclusiveAcross`), so only each base's own are written.
A platform key (`:focus-visible`, `[aria-invalid="true"]`), which several bases
share and no vocabulary names, is not told apart so: a state whose keys include
one is nested with `whenNested(outer, (and) => ({ …, ...and(inner, value) }))`
(`check.styles.ts`), which pairs each base's keys with its own, as a build
flattened for one base does. It replaces shadcn/ui's `cn-*` class per part and its copy of each rule in
every style's stylesheet. Popups move with transitions, which reverse mid-flight;
Ark UI keeps a popup mounted only for an animation, so on Ark the same fade and
zoom are keyframes on its `data-state`.

One file per style, as shadcn/ui writes its CSS, composed into this module by a
generator, would render the same, but at twice the lines, a file more per style,
and with the editor's diagnostics, `trace`, navigation and hot reload landing on
generated code; the per-style view it would give is the builder's output, each
style's flattened module. A property only some styles set goes under each of
their conditions, Nova's included, never a base value with explicit defaults for
the others, so an installed style carries no dead declaration.

**Markup is written per framework and base, and holds no style values.**
Each folder of `registry/bases`, named `<framework>-<base>` (`react-base`,
`vue-ark`, `angular-ng` …, eighteen in all), holds its copy of a component,
applying the same style modules: `sx` on elements, `props()` spread
on a library's part. Part and prop names follow upstream's copy for that base,
so a shadcn/ui user on React Aria finds the API they know (its `Dialog` is the
modal, inside `DialogTrigger`), and every copy writes the same `data-slot`s. A
Vue component cannot receive `sx` as a prop: a caller's `:sx` reaches it as a
`class`, which Vue adds to the root's own classes instead of merging them, so
each Vue part turns attribute fallthrough off, takes the caller's classes with
Kirana's `useSx()` (`@kirana-style/core/vue`) and puts them last in its root's
own `:sx`, the same per-property merge `sx` gets. A Svelte component receives a
caller's `sx` as its `class` prop, which it puts last in its root's `sx` the same
way, with no helper: `sx={[own, className as Sx]}`. A `class` given beside an
element's `sx` merges after it, entry by entry, so `class={className} sx={own}`
would put the caller last too, without the cast; the registry's parts keep the
first form. An Ark `asChild` child that has an `sx` names the props' class and
style (`<button {...props()} class={props().class} style={props().style}
sx={…}>`), which is harmless: a spread's class and style reach an `sx` beside
them too. Solid's JSX takes `sx` as React's does, and a component
passes its `sx` prop on last (`splitProps` keeps the props reactive). On a component `sx` is an
ordinary prop, so a part on an Ark UI part spreads `{...styleProps(local.class, own, local.sx)}`:
a class an `asChild` parent hands it first, its own styles, the caller's last. A part whose root
is one of the registry's own components passes the caller's on as `sx`, merged after that
component's own. An Angular
template reaches only its component's members, so Kirana merges `sx` in the
browser there: each Angular part is a directive on the element the caller writes
(`<button kuiButton>`, `<div kuiCard>`), which merges its own styles with its `sx`
input (`partSx`) and binds the result to the host's `class` and `style`. Each part
provides `provideSxPart()`, which keeps Kirana's own `SxDirective` off its element,
so a template writes `[sx]` on parts and plain elements alike. Each
framework's markup compiles in its preview app (`apps/preview-<framework>`),
which is where its templates are checked. Icons are named once for every library (`IconPlaceholder`) and
drawn from framework-neutral data, so one map serves every framework. In an installed
React project the placeholder is gone: shadcn/ui's CLI replaces each one with the
project's icon library's component, keeping its other attributes, and drops the
import of any module whose path holds `icon-placeholder` (hence
`registry/icons/icon-placeholder.tsx`). So a placeholder takes only what an icon
component takes: a style is spread on it as `{...props(…)}`, never given as `sx`,
which an icon library would not read.

**Vue, Svelte and Solid share one base, Ark UI, and it carries all 64 of shadcn/ui's
items**: on its components, as plain markup, or on a package each
framework has (Embla for the carousel, TanStack Charts, Sonner's ports). Ark UI has
no menubar: the bar is the registry's own around Ark UI's menus, as on ng-primitives. The message scroller's and the questionnaire's logic is upstream's own
React package: every framework but React draws the message scroller on Kirana
Primitives' (`@kirana-ui/<framework>/message-scroller`), whichever its base, and
Solid 1, which Kirana Primitives has no adapter for, on its framework-free core
(`@kirana-ui/core/message-scroller`) through a binding of its own
(`registry/lib/solid/message-scroller.ts`); and the questionnaire on that
logic written once without a framework (`registry/lib/questionnaire.ts`), through
a binding of its own (`lib/<framework>/questionnaire.ts`), on every base. React Aria also carries 61, lacking the menubar, navigation menu
and toast. Every headless library here has its state vocabulary in
`@kirana-style/states`.

**Vue has a second base, Reka UI** (`registry/bases/vue-reka`, at
`/preview/vue/reka/`), with Ark UI's 64 components on Vue, the Menubar
Reka UI's own. Its parts take the
same props as the Ark UI ones and turn them into Reka's, so Vue's examples, blocks and charts are the same files on every Vue base,
and both are checked against React's pages. A base is one more key per state
(`reka:` in `core/states.ts`), not another set of styles. **Svelte's second
base is Bits UI** (`registry/bases/svelte-bits`, at `/preview/svelte/bits/`),
built the same way, with 63 of Ark UI's 64 components on Svelte, all but the
toast, which Bits UI has none of. **React's third base is ui-sdk**
(`registry/bases/react-uisdk`, at `/preview/react/uisdk/`), one headless core
that also renders in Vue, Svelte, Solid and Angular. It carries all 64 components, the
examples, blocks and charts: each part takes its Base UI twin's props, so
React's examples copy over unchanged. Calendar, Carousel, Chart, Command, Input
OTP, Resizable and Sonner stay on the libraries Base UI's parts use. **Vue's
third base is ui-sdk too** (`registry/bases/vue-uisdk`, at
`/preview/vue/uisdk/`), its parts taking their `vue-ark` twins' props, with
every component Ark UI carries on Vue, on ui-sdk's own Input OTP
and Resizable.
**Svelte's third base is ui-sdk** (`registry/bases/svelte-uisdk`, at
`/preview/svelte/uisdk/`), its parts taking their `svelte-bits` twins' props
(Ark UI's, with Bits UI's library-free parts as they are), with every
component Ark UI carries on Svelte. **React's fourth base is Kirana
Primitives** (`registry/bases/react-kirana`, at `/preview/react/kirana/`), the
family's own headless library (`@kirana-ui/react`), with all 64 components and
every example, block and chart React's Base UI base has; each part takes its
Base UI twin's props. Where upstream uses a widget of its own and the primitives
have the component, the part is on the primitive with the widget's props (Command
for cmdk, Input OTP for `input-otp`, Resizable for `react-resizable-panels`,
Carousel for Embla, scrolling natively, its `plugins` the primitive's
`autoplay` and its `align` the slides' `scroll-snap-align`, Message Scroller for shadcn/ui's,
keeping its provider, hooks and props); Sonner stays on its library. The
primitives write Base UI's attribute names, so a project installed for `kirana`
keeps Base UI's state keys and needs no keys of its own. **Vue's fourth base is Kirana
Primitives too** (`registry/bases/vue-kirana`, at `/preview/vue/kirana/`, on
`@kirana-ui/vue`), with all of Vue's 64 components: its parts take their Ark UI twins' props
(`v-model`, `default-value`, `checked-change` given `{ checked }`), the plain
components are Vue's own, and the ones on Reka UI's `Primitive` take the
primitives' (`@kirana-ui/vue/primitive`), with the same `as` and `as-child`. **Svelte's fourth base is Kirana Primitives as
well** (`registry/bases/svelte-kirana`, at `/preview/svelte/kirana/`, on
`@kirana-ui/svelte`), with all 64 of Svelte's components, the toast among them,
which its Bits UI twin lacks: its parts take the Ark UI twin's props, as the Bits
UI base's do. On both, the carousel is the primitives' Carousel, as on React's,
with `autoplay` in place of `plugins`. **Solid's second base
is Kirana Primitives** (`registry/bases/solid-kirana`, at
`/preview/solid/kirana/`, on `@kirana-ui/solid`), with all 64 of Solid's
components, the Message Scroller among them: its parts take the Ark UI twin's props, Ark's `asChild` becoming a
part's `render`, and its carousel is the primitives' Carousel, as on React's, with `autoplay` in
place of `plugins`. It runs on **Solid 2**, which `@kirana-ui/solid` needs, in the
app that ui-sdk's base is in (below). Every Kirana Primitives base draws the calendar with the primitives' own
Calendar (several days, several months, the month held by the caller), as
react-day-picker's markup and attributes, so `calendar.styles.ts` serves them
unchanged. **Angular's
second base is Kirana Primitives too** (`registry/bases/angular-kirana`, at
`/preview/angular/kirana/`, on `@kirana-ui/angular`): each registry directive
keeps its selector, inputs and outputs and takes its primitive as a host
directive, since the primitives' selectors are the registry's (`kuiDialog` …);
a content part draws the primitives' structural portal in its template around
the caller's children, and its Message Scroller is the primitives' too. Its carousel is the primitives' Carousel too, `[autoplay]` in place of
`[plugins]`, and `(setApi)` emits the same api object as React's. **Angular's third base is ui-sdk**
(`registry/bases/angular-uisdk`, at `/preview/angular/uisdk/`, on `@ui-sdk/angular`), with the
64 components its ng-primitives base has: each directive keeps its `angular-kirana` twin's
selector, inputs and outputs and takes ui-sdk's part as a host directive, or draws it
around the caller's children where that part is structural. **Solid's third base is ui-sdk**
(`registry/bases/solid-uisdk`, at `/preview/solid/uisdk/`), on **Solid 2**:
ui-sdk's Solid adapter needs Solid 2, as Kirana Primitives' does, and Ark
UI's runs on Solid 1. So the two build in an app of their own
(`apps/preview-solid2`, served at the same URLs by a rewrite), with their own
helpers (`registry/lib/solid2`) and Solid 2 resolved from that app for the
registry's files too. A project installs either from Get Code's Solid 2
template (`vite-solid2`, from Kirana's example of the same name), the one Solid
template they run on, which takes no other base.

**Angular is on ng-primitives, and it carries all 64**: its message scroller is
Kirana Primitives', and its questionnaire is drawn on the registry's own logic, as
on Vue, Svelte and Solid.
The controls and disclosures put ng-primitives' directives on the part's host;
the direction is the Angular CDK's `Directionality`, which ng-primitives reads;
the carousel is Embla's core, the chart TanStack Charts' Angular adapter and
Sonner `ngx-sonner`. Where ng-primitives has no part, or its part cannot keep
shadcn/ui's composition, the part is the registry's own:

| Parts                                                                      | Why                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Popover, Tooltip, Hover Card, the menus, Select, Combobox, Navigation Menu | ng-primitives' overlays render a template the trigger is bound to in the caller's template, which a part cannot set from its code, and their one element carries the position where Base UI draws a positioner and a popup: they are a layer on Floating UI (`lib/angular/popup.ts`, `lib/angular/menu.ts`) in Base UI's markup |
| Dialog, Alert Dialog, Sheet, Drawer                                        | that layer's state drawn as Base UI draws a modal (`lib/angular/modal.ts`); the drawer's swipe and snap points are Base UI's variables                                                                                                                                                                                          |
| Menubar                                                                    | none in ng-primitives (nor in Ark UI): the menus Dropdown Menu uses, with Base UI's bar around them                                                                                                                                                                                                                             |
| Slider                                                                     | ng-primitives' sliders take one thumb or two                                                                                                                                                                                                                                                                                    |
| Input OTP, Resizable, Scroll Area                                          | the markup React's libraries draw, where `angular-split` and `ngx-scrollbar` draw elements of their own                                                                                                                                                                                                                         |
| Toast                                                                      | Base UI's toast, its store and its markup, written for Angular (`ui/toast.ts`), so the style module reads the attributes and variables it reads on React                                                                                                                                                                        |
| Calendar                                                                   | react-day-picker's markup on `@internationalized/date`                                                                                                                                                                                                                                                                          |

`dashboard-01`'s table is TanStack Table's Angular adapter, and its rows sort
with dnd-kit's own engine, `@dnd-kit/dom`, which the Vue, Svelte and Solid
adapters wrap.

**What a project installs is the same module, flattened, and Kirana checks it.**
`packages/builder` writes the registry (`vp run registry`): for each combination of
framework, base and style, every style module with the other styles' entries and
the other bases' state keys removed and the chosen style's merged into the base
look, as readable source. Removing a condition that always holds can change which
entry wins (a style's override outranks a breakpoint only while it is a
condition), so the builder asks Kirana which value wins, before and after, and
fails on a difference. It asks through one session of Kirana's library API
(`Driver` from `@kirana-style/compiler`, its `trace()`), every question in a batch,
and compares the answers as data; the whole check takes under a second. A
difference needs no search over every combination of the remaining conditions:
an entry applies when all its conditions hold, so for each live entry and
flattened entry with different values, holding just their own conditions is the
one case to test. It reads the modules by running them with Kirana's functions
recording their arguments, which keeps what the source writes (its literals,
constant tokens and nesting, which `when()` a state key came from). Kirana's own
definitions (`kirana-style export --definitions`) give each entry's key path and
written value too, but not which base a state key belongs to, and two bases can
write the same attribute (Base UI's and Ark UI's `data-orientation`), so only
running `when()` with keys tagged by base tells flattening which ones to keep. It proves
that reading faithful by writing each module back unflattened and comparing
Kirana's ranking with the source's, a recipe's entries in the part that declares
them. State
keys carry their base from `core/states.ts`, so a component's own attribute that
looks like another base's key is never removed. Styles that merge are flattened
merged: a recipe's variant merges over its base entry by entry, and on the site a
style's entry in the base outranks the variant's plain one, which it no longer
does once its condition is removed. So a variant is written as what it changes
in the flattened base, and the check compares the flattened base and variant
merged, as the installed recipe merges them. Handles composed at a use site
(`sx={[a, b]}`, `styleProps(a, b)`, `:sx="[a, b]"`) meet the same way: a style's
entry in one beside a plain value in a later one flips once each is flattened
alone, so the check also reads every composition in the markup and compares it
merged live against each handle flattened, then merged. And an item's
dependencies must have markup wherever the item has: a style module importing
another component's makes the item need that component on every framework,
including one without it. The items speak shadcn/ui's schema and are validated
with its own.

**A project installs with Kirana's own installer, on every framework.** The
builder also writes the registry in Kirana's format (`/r/<item>.json` and
`/r/index.json`): one item per component, its style modules as written, its markup
per framework and base, and each module flattened for every style and base, the
same modules the check above proves. Every file the builder writes, shadcn/ui's
export included, is compact JSON, since every reader parses it; `kirana-style ui
view <item>` shows a person what an item holds. `kirana-style ui init` sets a project up from
the `kirana` item: its configuration spread into `kirana.config.ts`, `reset.css`
beside Kirana's stylesheet, `htmlStyles` on `<html>` (the project's own theme among
them, `lib/brand.ts`, a file the item gives the project: written once, never planned
again), and with `--preset` the design's attributes there; `kirana-style ui add`
installs the components with the build for that design, and
`kirana-style ui preset <code>` changes it later.
Every item is checked with Kirana's own reading of the format
(`@kirana-style/registry`) as the builder writes it, and CI installs the slice
this way into the project skeletons Get Code offers (`vp run install`: one per
framework and base, across the toolings and the workspaces; by hand, any skeleton,
`bun scripts/install-smoke.ts <combination>@<skeleton>`), builds, lints and
type-checks them with the skeleton's own scripts, and validates their lockfiles.

**A project starts from a composed skeleton.** `packages/create` is the catalog
of what a project can be (frameworks and bases, templates, monorepos, toolings,
runners), each app skeleton as data (its files, manifest and Vite config, built
from Kirana's example of the same name), the tooling and workspace layers, and a
composer that merges them into one project's files; `vp run templates`
(`scripts/templates.ts`) packs every combination the rules allow into
`r/templates/<id>.tgz` beside the registry's index, listed in
`r/templates/index.json` in Kirana's registry-templates schema, which
`kirana-style ui init --template @kirana/<id>` reads: it unpacks the archive,
installs it with the package manager running it (a Turborepo's root asks for it
as `{packageManager}`, since turbo needs the field) and goes on in the app the
root's `kirana-template.project` names. Get Code writes that one command. In a
workspace the components live in `packages/ui` (`init --workspace`), the app
imports them as `@workspace/ui/*`, and the tooling's configuration sits at the
root over every package. Adding a template, a tool or a workspace kind is an
entry in the catalog and its layer: the dialog, the build and the install check
read the catalog. A template and a base on a framework's other major say so in
it (`RUNTIMES`: Solid 2, for `vite-solid2` and Solid on ui-sdk and on Kirana Primitives), and go only
with each other. Installed so, each combination
renders the site's preview pages, value for value. A style module imports only
what every framework installs: a control's width inside a Field is in
`field-scope.styles.ts`, which declares Field's relation optional, not in Field's
own module, so a control installed without Field reads it and never matches.

**A React project installs with shadcn/ui's CLI, without Tailwind.**
`shadcn add @kirana/<item>` works in a Vite, React and Kirana project with no
Tailwind: the items carry no CSS variables for the CLI to write, and its import,
icon and `"use client"` transforms apply as they do to upstream's items. Installed
this way, the slice builds, type-checks, and renders the computed styles of the
site's preview pages, value for value. `shadcn init` does not work: it checks for
Tailwind first, with no way to skip the check. So a project's `components.json`
comes from this site: the `@kirana` registry, the combination as its `style`,
the `iconLibrary` the CLI resolves icons with, and `tailwind.css` pointing at any
stylesheet, which the CLI leaves alone. The design system comes as a
`registry:base` item, which `shadcn add` installs, files and packages, but
without merging its configuration into `components.json`: one more reason that
file comes from here. What no item can do is left to `kirana-style init` and the
app's entry: Kirana's plugin and configuration (spreading the design system's
`registryConfig`, with the `reset` layer), the stylesheet, the reset, the font,
and the design system's classes on `<html>` and `<body>`.

**A preview is the item alone, in the design its URL names, on every framework.**
`/preview/react/<base>/<item>` is a page of the React preview app, prerendered
for every item and base and given the design by the inline script (a page byte
for byte the same as an earlier base's, some 700 of them, is not written: the
`_redirects` rule the build adds serves that base's page at its URL, and the page
reads its base from the URL as the original did);
`/preview/vue/ark/<item>` is a page of the Vue preview app, and so on for each
framework, each built into the same Worker's static files. Each non-React preview is one
page, its app's, which reads the item from the path: the site's `_redirects`
serves it at every `/preview/<framework>/<base>/<item>` (a 200 rewrite, so no
Worker runs), where a copy per item would count against the Worker's 20,000
static files. For the same reason a preview takes the design's fonts from the
site's own assets (`previewFonts`): every app bundles the same `@fontsource`
files under the same hashed names, so a preview's font URLs point at the site's
`/assets/<name>` and its own copies are left out, about 140 files an app. And
their builds group the items' code by
component, chart kind and block, a demo's own parts (`components/<demo>/`) with it
(`previewChunks` in `@workspace/vite-config/preview`), not a chunk per item: a
page loads its siblings' code too, a few kilobytes. React's prerendered pages
import their item from its group the same way (`previewGroups`, in its builds
only): each base's map still names an item by itself, and the build turns that
import into one of the group's module, so React's four bases write a chunk per
group rather than one per item (about 1,100 files, not 3,900). Both read the same query and
take the same message (`registry/core/preview.ts`): upstream's `?preset=` and
`design-system-params`, so shadcn/ui's customizer and ours can drive either, and
the conformance harness can open one item and preset on both sites. A change of
design changes attributes and the URL, never CSS.

## The build setup

`packages/vite-config` exports `defineAppConfig()`; each app's `vite.config.ts` is
two lines. The Kirana plugin runs ahead of the framework plugins so modules reach
them already compiled.

Everything else is in the app's `kirana.config.ts`:

- `layers: { before: ["reset", "base", "typeset"] }` places the registry's reset, the
  docs' code colours and `typeset.css` below every Kirana rule. The stylesheet begins
  with `@layer reset, base, typeset, kirana;`, the same in development and production.
- Targets default to the `light-dark()` floor (Chrome 123, Safari 17.5, Firefox
  120). Colours are never rewritten at that floor.

The root route links `@kirana-style/core/stylesheet.css?url` first, so its layer
statement fixes the order before the page's own stylesheet (`registry.css`, the reset) loads. In development the plugin
serves the live stylesheet with CSS hot updates; in a build it writes the finished
stylesheet into that asset, renamed by content hash.

```mermaid
flowchart LR
  subgraph authored["What you write"]
    T["core/scales.ts<br/>constants"]
    V["core/tokens · context · axes<br/>defineTokens · relation · keyframes"]
    C["styles · bases<br/>css() · sx"]
  end
  subgraph build["Build"]
    P["@kirana-style/vite → Kirana engine (Rust)"]
  end
  subgraph out["Output"]
    I["inlined literals<br/>no CSS"]
    A["@layer reset, base, typeset, kirana<br/>tokens · themes · contextual · atoms"]
    H["class strings in the modules<br/>__k.sx() only for runtime values"]
  end
  T --> P --> I
  V --> P --> A
  C --> P --> H
```

Server rendering needs nothing extra: compiled modules contain class strings and
a pure 1 kB merge runtime, and the stylesheet is an ordinary asset.
