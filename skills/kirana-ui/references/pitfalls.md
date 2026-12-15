# Known pitfalls, and what to do

Each is something a project met, with the fix. Read the one that matches before working around it.

## A popup loses a section's theme, `dir` or colour scheme

Popups (a select's list, a menu, a dialog, a tooltip) are drawn at the end of `<body>`: they read
what `<html>` has, which `kirana-style ui init` sets. A theme, `dir` or `color-scheme` on one
section does not reach the popups its components open.

- Set them on `<html>` when you can.
- On the Kirana Primitives base, wrap the section in `PortalProvider` (`container` = the section's
  element), from `@kirana-ui/<framework>` (Angular: `<ng-container kpPortalProvider [container]="el">`).
- On the other bases, the popups follow `<html>`.

## A menu or select label throws when it opens (Base UI)

`DropdownMenuLabel`, `ContextMenuLabel`, `MenubarLabel`, `SelectLabel`, `ComboboxLabel` must sit
inside their `*Group` (or `*RadioGroup`): Base UI throws "MenuGroupContext is missing" otherwise.
Type checks do not catch it. shadcn/ui's own examples sometimes have a lone label: wrap it.

## A select's list stays put while the page scrolls

A list opened over its trigger (`alignItemWithTrigger`, the default) is placed once. Base UI holds
the page's scroll while it is open, and so do Kirana Primitives. If a project's own select
drifts, keep `alignItemWithTrigger` and make sure the installed `select` is the registry's current
one (`ui diff select`), or pass `alignItemWithTrigger={false}`.

## A link drawn as a button is announced as a button

On React's Base UI, UI SDK and Kirana Primitives, the registry's
`<Button render={<a href="…" />} nativeButton={false}>` stays a link; a hand-written wrapper over a
primitive may not. On React Aria use `LinkButton`, from the same file: its `Button` is always
announced as a button. On any base, `buttonVariants` on a plain `<a>` is a link that looks like a
button. Do not add `role="button"` to a link.

## A submit button does not submit

A button that submits its form passes `type="submit"`; every other button inside a form passes
`type="button"` (a trigger, a toggle), or it submits the form. The registry's parts do; check your
own triggers.

## A scroll area does not cap its height

Give the `ScrollArea` root a `height` or a `maxHeight` (`sx`): the viewport takes it and scrolls.
Do not wrap it in a flex container to force it.

## The lint rule `kirana/use-logical-properties` flags the installed components

The rule is off by default (a project's own policy). The components keep shadcn/ui's physical
sides where shadcn/ui does (centring with `left: 50%`, a sheet pinned to its side), so they behave
in a right-to-left page as shadcn/ui's do. If the project turns the rule on, leave the components
out: `{ files: ["src/components/ui/**"], rules: { "kirana/use-logical-properties": "off" } }`.
In your own code, prefer logical properties (`paddingInlineStart`, `insetInlineEnd`).

## `format:check` fails on a new project

Every `kirana-style ui` command that writes files runs the project's formatter on them, so this means
a `kirana-style` older than 0.4.7, a formatter the project lists and has not installed (the command names
it), or `--no-format`. Run the project's `format` script. It is safe: `ui add`, `ui update` and
`ui preset` compare a file with its formatting set aside, and report one that differs only so as
"kept as the project has them". Only a real change stops them: run `npx kirana-style ui diff
<item>`, then merge by hand or `ui update`, never `--overwrite` over a change the project made.

## `typecheck` fails before the first build

Some frameworks generate types when they run (TanStack Start's `src/routeTree.gen.ts`, Nuxt's
`.nuxt`, Astro's `.astro`). A project from a current template carries TanStack's file; in an older
one, or after deleting it, run `build` (or `dev`) once before `typecheck`, and commit
`routeTree.gen.ts` so a fresh clone type-checks.

## A command menu finds nothing, or the wrong rows

`CommandItem` is filtered by its `value` when it has one, and by its text only when it has none,
as cmdk does. An item with `value="settings-01"` and the text "Settings" is not found by typing
"settings" unless the value says so. Give each item a `value` a reader would type, or leave
`value` out, or pass `keywords`; for a ranking of your own, `shouldFilter={false}` on `Command`
and filter the rows yourself.

## A combobox's value is typed as an item or a list (Angular on Kirana Primitives)

On the Kirana Primitives base a combobox takes the type of its items, on every framework:
`[(value)]` and `(valueChange)` hold an item or `null`, or a list of items with `multiple`, and
the highlighted item is an item. Angular's compiler reads the items' type from `[items]` alone,
and a list only from a literal `[multiple]="true"`: with the bare `multiple` attribute, or a bound
boolean, `(valueChange)` is either an item or a list. Write `[multiple]="true"`. Items written
`as const` make the value one of those literals: hold it as that type
(`(typeof frameworks)[number] | null`), or give the items a wider one (`readonly string[]`).

## A colour is right in light and wrong in dark

Every colour is a `light-dark()` pair. A raw colour, or a token used for something it was not made
for, keeps one value in both modes. Use the token whose name says the role (`theme.mutedForeground`),
or add a token with both values.

## After a mode switch, some colours stay in the old mode (in a headless browser)

Read in a headless Chrome that paints no frames (a webview or a browser driven without a GPU), a
component with `transition: color …` keeps its old colour after `data-mode` changes, in an
interpolated form (`oklab(…)`), while text with no transition has the new one: the transition
started and no frame advanced it. Chrome with frames, Firefox and Safari all finish it. It is the
probe, not the page: launch Chrome with `--disable-gpu --disable-software-rasterizer`, or wait
for the page's animations (`await Promise.all(document.getAnimations().map((a) => a.finished))`)
before reading a colour. Do not turn transitions off in the project for it.

## An icon is the wrong size, or `sx` on it is reported

Icons take their size from the component they sit in. Do not size an icon yourself; if one must
differ, set the component's icon size where the component exposes it. An icon is imported from the
project's icon library (`lucide-react` …), a component from a package, so `sx` on it does nothing
and `check` says so (`sx-on-external-component`): spread `{...styleProps(handle)}` instead
(`props as styleProps` from `@kirana-style/core`).

## A built Analog page asks for Angular's runtime compiler (UI SDK)

On Analog, a page using an Angular on UI SDK component works in `dev` and, built, draws nothing:
the console says "JIT compiler unavailable". Analog's build links only packages in the Angular
Package Format, and `@ui-sdk/angular` ships plain modules. Get Code's Analog template links them
in `vite.config.ts` (`linkPartialDeclarations()`, with `@babel/core` and
`@angular/compiler-cli/linker/babel`): keep it. A project started otherwise copies it from a new
`analog-angular` project. The Angular CLI links every package itself.

## A style compiles and does not apply

1. `npx kirana-style trace <file>:<line> <property>`: which rule wins, and why.
2. A component's state style beats a plain caller value: write yours under the same condition.
3. A style on a third-party part needs `styleProps`, not `sx`.
