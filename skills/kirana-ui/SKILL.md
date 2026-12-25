---
name: kirana-ui
description: "Build interfaces with Kirana UI, the shadcn/ui components rebuilt on Kirana (installed with kirana-style ui from the @kirana registry) for React, Vue, Svelte, Solid and Angular, on Kirana Primitives, Base UI, React Aria, Ark UI, Reka UI, Bits UI, UI SDK or NG Primitives. Use whenever a project has kirana-style.lock.json, components under components/ui from the @kirana registry, or asks to add, restyle, theme, compose or debug a Kirana UI component, a block, a chart or an AI Elements chat pattern. It is not shadcn/ui on Tailwind: no className strings, no cn(), no dark: variant."
---

# Kirana UI

Kirana UI is shadcn/ui's components, blocks, charts and AI Elements rebuilt on Kirana (compiled
`css()` styles, no Tailwind), for five frameworks and several headless bases. A project installs
the components' source into itself, as shadcn/ui does, and owns it from then on.

This file holds the rules and the first commands; the references at the end hold the rest. Two
other skills sit under this one; install them too:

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
3. `npx kirana-style export` for the design system's real tokens, imported from the files `init`
   wrote (`theme.primary` from `@/lib/kirana/tokens`, the scales from `@/lib/kirana/scales`).
   Never hard-code a colour or a size the tokens have. An installed style module has its sizes
   written out (`"0.875rem"`): that is the installer's output, not the way to write your own.

## The first commands

```sh
npx kirana-style ui add button dialog          # with every item they need
npx kirana-style ui add dialog --dry-run       # what it would write, first
npx kirana-style ui preset <code>              # a new design, never by editing every file
npx kirana-style ui init --base <base>         # another base, never by editing ui.base
```

A brand-new project starts from the command the site's Get Code (`/create`) writes:
`npx @kirana-style/registry init --template @kirana/<template> my-app --framework <f> --base <b> --preset <code>`.

`add` runs `kirana-style check` on what it wrote: a failure there is a real problem, read it.
Then read the file it wrote for the parts and props it exports, imported from the item's name
(`import { Button } from "@/components/ui/button"`).

## The rules

1. **Styles are `css()` handles, passed as `sx`.** `<Button sx={styles.save}>`, several
   `sx={[styles.a, styles.b]}`. Never `className`, `class` strings, Tailwind utilities, `cn()`,
   `clsx()`, `cva()` or `dark:`. Each framework spells `sx` its own way (`:sx` in Vue, `[sx]` on
   Angular's directives).
2. **Keep the component's API.** The parts, props, variants and `data-slot` names are
   shadcn/ui's (`variant="outline"`, `size="sm"`, `<DialogContent>` …). Read the installed file
   for what a part takes; do not add props shadcn/ui's component does not have.
3. **Restyle by editing the installed file or passing `sx`**, not by wrapping it in a `div` and
   targeting its children. A caller's `sx` merges per property and condition: to beat a
   component's state style (`[data-state="open"]`), write yours under the same condition.
4. **A state is a typed key, never a hand-written attribute.** Each base writes its own
   attributes, and `@kirana-style/states` names them all. In a style of your own, import the key
   from the entry for the project's base (`kirana-ui` for `kirana`, `base-ui`, `react-aria`,
   `ark-ui`, `reka-ui`, `bits-ui`, `ui-sdk`, `ng-primitives`), by the name that base gives the
   state (each base's: `references/frameworks.md`):

   ```ts
   import { Switch } from "@kirana-style/states/kirana-ui"

   const row = css({ opacity: { base: 0.6, [Switch.Root.checked]: 1 } })
   ```

   A misspelt key (`Switch.Root.chekced`) fails `tsc`, the lint rule and `kirana-style check`. A
   misspelt string (`"[data-chekced]"`) passes all three and never applies. The installed
   `*.styles.ts` files hold their states as strings, written out by the installer for the
   project's base: leave those as they are, and do not copy the habit.

5. **Composition follows the base.** "Render this as a link" is `render` on React (with
   `nativeButton={false}` on a Button; `LinkButton` on React Aria), `as-child` on Vue, an `asChild`
   snippet on Svelte, an `asChild` function on Solid.
6. **Colours are tokens, themes are `defineTheme`; the project's own go in `lib/brand.ts`**, never
   in `lib/kirana/`, which the registry rewrites (`references/design.md`). Every colour is a
   `light-dark()` pair: never a raw colour (`#3b82f6`, `rgb(…)`) where a token exists, never one
   colour for both modes. Dark mode is `data-mode` on `<html>` (`light`, `dark`, or `system` or
   left out for the system's); never a `dark:` variant or `prefers-color-scheme` in a component,
   nor Kirana's `mode` handles beside it. **Asked for a light, dark and system switch, follow the
   site's guide and do not write your own** (`/docs/design-system/dark-mode.md`). A project started
   from a template has the cookie and the before-paint script already (`lib/theme.ts`): build on
   them, do not add a second store.
7. **A component from a package does not read `sx`**: an icon from the project's icon library, a
   router's `Link`. On React spread `{...styleProps(styles.icon)}` (`props as styleProps` from
   `@kirana-style/core`); `check` reports `sx-on-external-component`. Import more icons from the
   same package, and let the component an icon sits in size it.
8. **AI Elements chat patterns run on the AI SDK or TanStack AI.** Pick the project's runtime and
   install its packages; never mix the two in one chat.
9. **Never copy a component** from shadcn/ui's site or a Tailwind project into this one: add the
   registry's item, or port it with the `kirana-migrate` skill.
10. **Never edit `kirana-style.lock.json` by hand**, and never `--overwrite` a file the project
    changed without saying so: run `ui diff` first.
11. **A Base UI menu's or select's label sits inside its group**: `DropdownMenuLabel` outside
    `DropdownMenuGroup` throws when the menu opens.

## Check your work

After every change, in this order, the same one the project's `README.md` and `AGENTS.md` give:

1. The project's `format` script, first, for what you changed (the installer formats what it
   writes itself).
2. Its `styles` script, which is `kirana-style check`: every Kirana diagnostic, with its code
   and a fix. Fix every error; do not silence one in the config without asking.
3. The project's own `lint` (`check` on Vite+) and `typecheck` scripts, then `build`.
4. Look at it in the browser, in light and dark, and right to left if the project is.
5. When it compiles but looks wrong: `npx kirana-style trace <file>:<line> <property>` says which
   rule wins and why.

A project Vite+ checks runs them as `vpr <script>`, steps 2 and 3 as one task, `vpr prepush`.

## The references

Read one when its topic comes up:

- `references/commands.md`: when you need a command or flag not shown here, what `add` writes on
  each framework, a new project's folder, another base, keeping up with the registry, the checks
  on Vite+ and in a workspace, shadcn/ui's CLI or the MCP server.
- `references/frameworks.md`: before writing markup or a state's style on the project's framework
  and base: `sx` per framework, a part rendered as another element, each base's states entry,
  keys and attributes.
- `references/design.md`: when using tokens or scales, building a light, dark and system switch,
  or placing an icon.
- `references/pitfalls.md`: when something goes wrong, before working around it: popups and
  themes, labels, scrolling, links, forms, linting, formatting, type checks, command menus,
  comboboxes, colours, icons, Analog.
- `references/labels.md`: when translating the components' own words ("Close", "Previous"): their
  props and each framework's labels provider, never an edit to the installed file.
- `references/testing.md`: when writing tests: jsdom, a real browser, Vitest's reloads, the Kirana
  Primitives testing kit, what to assert.
- `references/ai-elements.md`: when building an AI Elements chat: each runtime's packages, how
  their messages differ, scripted chats, TanStack AI's own skills.

Letting an AI agent use the page you build: the `kirana-ui-agent` skill.

The site's docs are plain markdown too: `llms.txt` (every page) and each page's `.md` twin, at
`https://ui.kirana.style`. Read the component's page before an unusual change.
