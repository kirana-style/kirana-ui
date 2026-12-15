---
name: kirana-ui
description: "Build interfaces with Kirana UI, the shadcn/ui components rebuilt on Kirana (installed with kirana-style ui from the @kirana registry) for React, Vue, Svelte, Solid and Angular, on Kirana Primitives, Base UI, React Aria, Ark UI, Reka UI, Bits UI, UI SDK or NG Primitives. Use whenever a project has kirana-style.lock.json, components under components/ui from the @kirana registry, or asks to add, restyle, theme, compose or debug a Kirana UI component, a block, a chart or an AI Elements chat pattern. It is not shadcn/ui on Tailwind: no className strings, no cn(), no dark: variant."
---

# Kirana UI

Kirana UI is shadcn/ui's components, blocks, charts and AI Elements rebuilt on Kirana (compiled
`css()` styles, no Tailwind), for five frameworks and several headless bases. A project installs
the components' source into itself, as shadcn/ui does, and owns it from then on.

Two other skills sit under this one; install them too:

- **`kirana`** (`npx skills add kirana-style/kirana`): writing Kirana styles, `css()`, `sx`,
  tokens, diagnostics. Every style you write here follows it.
- **`kirana-ui-primitives`** (`npx skills add kirana-style/kirana-ui --skill kirana-ui-primitives`):
  the headless library the Kirana Primitives base is built on, for a project on that base
  (`base: "kirana"`) or when you use a primitive directly. The installed package carries the same
  skill and its full reference for the version the project has:
  `node_modules/@kirana-ui/<framework>/llms.txt`.

## First, read the project

Before writing anything, find out what it is built with. Do not assume React or Base UI. A
project started from a template has an `AGENTS.md` and a `README.md` at its root that say where
things are and name its scripts: read them first.

1. `kirana-style.lock.json` and the `ui` block of `kirana.config.ts`: the framework, the
   **base** (`kirana`, `base`, `aria`, `ark`, `reka`, `bits`, `uisdk`, `ng`), the design (a preset
   code), the aliases (`@/components/ui`).
2. `npx kirana-style ui view <item>` for what a component installs on this framework and base;
   `npx kirana-style ui search <query>` for what exists. Never invent a component or a prop:
   if the registry has no such item, say so.
3. `npx kirana-style export` for the design system's real tokens. They are imported from the
   files `init` wrote: `theme` and `radius` from `@/lib/kirana/tokens` (`theme.primary`,
   `radius.md`), the scales from `@/lib/kirana/scales` (`spacing(4)`, a function). Use those
   names; never hard-code a colour or a size the tokens have. An installed style module is
   written for the project's one design, so its sizes are written out (`"0.875rem"`): that is the
   installer's output, not the way to write a style of your own.

## Adding components

```sh
npx kirana-style ui add button dialog          # with every item they need
npx kirana-style ui add dialog --dry-run       # what it would write, first
```

- Files land at the project's aliases, each recorded with its hash in `kirana-style.lock.json`:
  `@/components/ui/dialog.tsx` on React and Solid, `dialog.ts` on Angular (its parts are
  directives: `Button`, used as `<button kuiButton>`), a folder with an `index.ts` on Vue and
  Svelte (`@/components/ui/dialog/Dialog.vue`). Either way a part is imported from the item's
  name: `import { Button } from "@/components/ui/button"`. Read the file `add` wrote for the parts and
  props it exports. Packages install with the project's package manager.
- `add` runs `kirana-style check` on what it wrote. A failure there is a real problem: read it.
- Every command that writes files runs the project's formatter on them (`--no-format` skips it). A
  file that differs only in formatting counts as unchanged to `ui add`, `ui update` and `ui preset`.
- Change the design with `npx kirana-style ui preset <code>`, never by editing every file.
- Move a project to another base with `npx kirana-style ui init --base <base>`, never by editing
  `ui.base` and adding each item again. It places every installed item on the new base, installs its
  packages and names the ones only the old base needed. A file the project changed stops it, as
  `preset` does: look at `--dry-run` first.
- `ui diff`, `ui outdated` and `ui update` compare with the registry; `update` keeps what the
  project changed and stops where both changed. An item's version is made from its content
  (`0.0.0-r8a782887`): it changes whenever the item does and says nothing of which is newer. One that
  `outdated` names with no `file(s) changed` changed on another framework or base, or in a package it
  needs; `ui update` records it.
- A brand-new project starts from the command the site's Get Code (`/create`) writes:
  `npx @kirana-style/registry init --template @kirana/<template> my-app --framework <f> --base <b> --preset <code>`.
  `my-app` is the new folder; `.` creates the project in the current folder, which must be empty.

The full command list, with flags: `references/commands.md`.

## The rules

1. **Styles are `css()` handles, passed as `sx`.** `<Button sx={styles.save}>`, never
   `className="…"`, never a Tailwind string, never `cn()`. Several: `sx={[styles.a, styles.b]}`.
   Each framework spells it its own way (`:sx` in Vue, `[sx]` on Angular's directives):
   `references/frameworks.md`.
2. **Keep the component's API.** The parts, props, variants and `data-slot` names are
   shadcn/ui's (`variant="outline"`, `size="sm"`, `<DialogContent>` …). Read the installed file
   for what a part takes; do not add props shadcn/ui's component does not have.
3. **Restyle by editing the installed file or passing `sx`**, not by wrapping it in a `div` and
   targeting its children. A caller's `sx` merges per property and condition: to beat a
   component's state style (`[data-state="open"]`), write yours under the same condition.
4. **A state is a typed key, never a hand-written attribute.** Each base writes its own
   attributes (`[data-open]` on Base UI and Kirana Primitives, `data-state="open"` on Ark and
   Reka, `[data-selected]` on React Aria), and `@kirana-style/states` names them all. In a style
   of your own, import the key for the project's base, by the name that base gives the state:

   ```ts
   import { Switch } from "@kirana-style/states/kirana-ui"

   const row = css({ opacity: { base: 0.6, [Switch.Root.checked]: 1 } })
   ```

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

   A misspelt key (`Switch.Root.chekced`) fails `tsc`, the lint rule and `kirana-style check`. A
   misspelt string (`"[data-chekced]"`) passes all three and never applies. The installed
   `*.styles.ts` files hold their states as strings, written out by the installer for the
   project's base: leave those as they are, and do not copy the habit.

5. **Composition follows the base.** "Render this as a link": React `render={<a href="…" />}`
   (with `nativeButton={false}` on a Button; on React Aria a Button that is a link is `LinkButton`,
   and `render` is a function), Vue `as-child` with the element in the slot, Svelte
   `{#snippet asChild(props)}`, Solid `asChild={(props) => <a {...props()} />}`.
6. **Colours are tokens, themes are `defineTheme`.** Every colour is a `light-dark()` pair. Dark
   mode is `data-mode` on `<html>` (`light`, `dark`, or `system` or left out for the system's),
   which the installed `lib/kirana/document.ts` reads; never a `dark:` variant or
   `prefers-color-scheme` in a component. Kirana's own docs also show `mode` handles from
   `@kirana-style/core`: a Kirana UI project uses `data-mode`, not both. **Asked for a light,
   dark and system switch, follow the site's guide and do not write your own**:
   `/docs/design-system/dark-mode.md` (its steps 2 and 3 are the cookie and the switch, built
   from the registry's Dropdown Menu; on a framework with a server, its step 6 reads the cookie
   there, so the page arrives in the reader's mode with no script and no hydration warning). A
   project started from a template has the cookie and the before-paint script already
   (`lib/theme.ts`, used by the starter page's plain menu, `components/home.menu.ts`): build on
   them, do not add a second store.
7. **Icons are the project's icon library, imported from its package.** The registry names each
   icon once per library; installing writes your library's own component (`ui.iconLibrary` in
   `kirana.config.ts`: `lucide-react` for Lucide on React, `@lucide/vue` on Vue). Import more
   from the same package. An icon is a component from a package, so it does not read `sx`: on
   React spread `{...styleProps(styles.icon)}` (`props as styleProps` from `@kirana-style/core`),
   as the installed files do. The same holds for any other package's component (a router's
   `Link`): `check` reports `sx-on-external-component` for it. An icon's size comes from the
   component it sits in; do not size it yourself.
8. **AI Elements chat patterns run on the AI SDK or TanStack AI.** Pick the project's runtime and
   install its packages; never mix the two in one chat: `references/ai-elements.md`.

## Check your work

After every change, in this order, the same one the project's `README.md` and `AGENTS.md` give:

1. The project's `format` script, first, for what you changed (the installer formats what it
   writes itself).
2. Its `styles` script, which is `kirana-style check`: every Kirana diagnostic, with its code
   and a fix. Fix every error; do not silence one in the config without asking. It reads typed
   state keys and tokens; it cannot tell a misspelt attribute string from a real one (rule 4).
   In a workspace run it from the root: it checks each package under its own
   `kirana.config.ts`, and says so when it compiled nothing.
3. The project's own `lint` (`check` on Vite+) and `typecheck` scripts, then `build`.
4. Look at it in the browser, in light and dark, and right to left if the project is.
5. When it compiles but looks wrong: `npx kirana-style trace <file>:<line> <property>` says which
   rule wins and why.

A project Vite+ checks runs its scripts as `vpr <script>` (`vp dev` at a monorepo's root is
Vite+'s own dev server, not the script), has steps 2 and 3 as one task, `vpr prepush`, which its
push hook runs too, and reaches the app's binaries from the root with
`vp -C apps/web exec kirana-style …`, no `cd`.

## Never

- Never `className`, `class` strings, Tailwind utilities, `cn()`, `clsx()`, `cva()` or `dark:`.
- Never a raw colour (`#3b82f6`, `rgb(…)`) where a token exists, and never one colour for both
  modes.
- Never edit `kirana-style.lock.json` by hand, and never `--overwrite` a file the project changed
  without saying so: run `ui diff` first.
- Never copy a component from shadcn/ui's site or a Tailwind project into this one: add the
  registry's item, or port it with the `kirana-migrate` skill.
- Never wrap a Base UI menu or select label outside its group (`DropdownMenuLabel` outside
  `DropdownMenuGroup` throws when the menu opens).

## When something goes wrong

The known pitfalls and their fixes (a popup losing a section's theme, a select left behind on
scroll, a link announced as a button, a scroll area that will not cap its height, the lint rule
that flags the components, formatting the installed files, a command menu that finds nothing, an
Angular combobox's value typed as an item or a list, a type check that fails before the first
build, tests that load the framework twice, colours that stay in the old mode in a headless
browser, a built Analog page asking for Angular's runtime compiler):
`references/pitfalls.md`. Tests: `references/testing.md`.

Letting an AI agent use the page you build: the `kirana-ui-agent` skill.

The site's docs are plain markdown too: `llms.txt` (every page) and each page's `.md` twin, at
`https://ui.kirana-style.workers.dev` (`https://ui.kirana.style` once the domain is attached; a
link to it inside a page resolves at the first address until then). Read the component's page
before an unusual change.
