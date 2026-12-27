# Each framework and base

The components keep shadcn/ui's names, parts, props and `data-slot`s on every framework. What
changes is how a style is passed, how a part is rendered as another element, and which
attributes say a state.

## Passing a style

| Framework | On a component or element                                      | Several                       |
| --------- | -------------------------------------------------------------- | ----------------------------- |
| React     | `<Button sx={styles.save} />`                                  | `sx={[styles.a, styles.b]}`   |
| Vue       | `<Button :sx="styles.save" />`                                 | `:sx="[styles.a, styles.b]"`  |
| Svelte    | `<Button sx={styles.save} />`                                  | `sx={[styles.a, styles.b]}`   |
| Solid     | `<Button sx={styles.save} />`                                  | `sx={[styles.a, styles.b]}`   |
| Angular   | `<button kuiButton [sx]="styles.save">` (parts are directives) | `[sx]="[styles.a, styles.b]"` |

A third-party component that does not read `sx` (a library's own part, not the registry's) takes
compiled props: React `{...styleProps(styles.a, sx)}` with
`import { props as styleProps } from "@kirana-style/core"`.

## Rendering a part as another element

| Framework                                  | Written                                                                                                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React (Base UI, UI SDK, Kirana Primitives) | `<Button render={<a href="/docs" />} nativeButton={false}>Docs</Button>`                                                                                                |
| React (React Aria)                         | `<LinkButton href="/docs">Docs</LinkButton>`, from the button's file; a part with a `render` prop takes a function: `render={(props) => <a {...props} href="/docs" />}` |
| Vue                                        | `<Button as-child><a href="/docs">Docs</a></Button>`                                                                                                                    |
| Svelte                                     | `<Button>{#snippet asChild(props)}<a {...props()} href="/docs">Docs</a>{/snippet}</Button>`                                                                             |
| Solid                                      | `<Button asChild={(props) => <a {...props()} href="/docs">Docs</a>} />`                                                                                                 |
| Angular                                    | the directive on the element itself: `<a kuiButton href="/docs">Docs</a>`                                                                                               |

On React, `nativeButton={false}` tells the Button its element is not a `<button>`, and the
registry's Button then keeps the link's role. The other frameworks need no such prop.

A trigger drawn as your own component spreads the props it is handed onto its element, and passes
`type="button"` when it is a `<button>` inside a form.

## The bases

| Base                         | Frameworks                                   | A state is                                                           | Notes                                                                                                   |
| ---------------------------- | -------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Kirana Primitives (`kirana`) | all five                                     | present or absent: `[data-open]`, `[data-checked]` (Base UI's names) | the family's own primitives; `PortalProvider` for popups in a section                                   |
| Base UI (`base`)             | React                                        | present or absent: `[data-open]`, `[data-highlighted]`               | a menu's or select's label must sit inside its group                                                    |
| React Aria (`aria`)          | React                                        | `[data-selected]`, `[data-pressed]`, `[data-focus-visible]`          | props are React Aria's (`onPress`, `isDisabled` inside parts)                                           |
| Ark UI (`ark`)               | Vue, Svelte, Solid                           | `[data-state="open"]`, `[data-state="checked"]`                      |                                                                                                         |
| Reka UI (`reka`)             | Vue                                          | `[data-state="open"]` (Radix's)                                      |                                                                                                         |
| Bits UI (`bits`)             | Svelte                                       | `[data-state="open"]`                                                | no toast                                                                                                |
| UI SDK (`uisdk`)             | React, Vue, Svelte, Solid (Solid 2), Angular | `[data-open]`, `[data-selected]` on a tab                            | UI SDK writes its own `data-slot`; the parts render under the registry's (on Angular, they put it back) |
| NG Primitives (`ng`)         | Angular                                      | Base UI's names                                                      |                                                                                                         |

Each framework's default base is Kirana Primitives, but on Solid 1, where it is Ark UI, since
Kirana Primitives on Solid needs Solid 2. The registry index's `defaultBase` lists Solid's as
`["kirana", "ark"]`, and `kirana-style ui` gives a project that names no base the first that runs on
its Solid. The project's base is in `kirana.config.*`'s `ui` settings. Never mix two bases' components in one project.

## A state's key, per base

In a style of your own, a state is a typed key from `@kirana-style/states`: import it from the
entry for the project's base, by the name that base gives the state.

| Base (`kirana.config.ts`) | Import from                          | A checked switch            |
| ------------------------- | ------------------------------------ | --------------------------- |
| `kirana`                  | `@kirana-style/states/kirana-ui`     | `Switch.Root.checked`       |
| `base`                    | `@kirana-style/states/base-ui`       | `Switch.Root.checked`       |
| `aria`                    | `@kirana-style/states/react-aria`    | `Switch.selected`           |
| `ark`                     | `@kirana-style/states/ark-ui`        | `Switch.Root.state.checked` |
| `reka`                    | `@kirana-style/states/reka-ui`       | `Switch.Root.state.checked` |
| `bits`                    | `@kirana-style/states/bits-ui`       | `Switch.Root.state.checked` |
| `uisdk`                   | `@kirana-style/states/ui-sdk`        | `Switch.Root.checked`       |
| `ng`                      | `@kirana-style/states/ng-primitives` | `Switch.Root.checked`       |

## Framework notes

- **Vue:** a part merges your `:sx` with its own; `v-model` where the shadcn/ui-vue port has it.
- **Svelte:** components take `sx` and `class`; Svelte 5 runes, from 5.56 (declaration tags,
  `{const x = $derived(…)}`, never `{@const}`; attachments, `{@attach}`, never `use:`); the
  `asChild` snippet is the way to change the element.
- **Solid:** on Ark UI, Solid 1; on Kirana Primitives and UI SDK, Solid 2 (`@solidjs/web`), with their
  own template (`vite-solid2`). Spread `props()` (a function) in `asChild`.
- **Angular:** each part is a standalone directive (`kuiButton`, `kuiDialogTrigger`); import the
  directives a template uses into its component; `[sx]` works on parts and plain elements alike.
