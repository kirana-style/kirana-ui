---
title: Installation
description: Start a project with Kirana UI's design system, or add it to one you have, with kirana-style ui.
section: start
order: 2
keywords:
  [
    install,
    init,
    template,
    turborepo,
    monorepo,
    eslint,
    oxlint,
    biome,
    prettier,
    vite,
    tanstack start,
    react router,
    next.js,
    astro,
    laravel,
    nuxt,
    sveltekit,
    solidstart,
    angular cli,
    vite+,
    vue,
    svelte,
    solid,
    angular,
    analog,
    setup,
  ]
---

# Installation

Kirana UI installs with `kirana-style ui`, Kirana's registry client. It sets Kirana
up where a project lacks it, installs the design system and wires it in, and then
copies each component you add into your project.

## With a coding agent

Choose a framework, its template and its base, copy the prompt, and paste it into your coding
agent in an empty folder:

<!-- ::copy-prompt -->

The prompt holds the same one command as below, written for your package manager, and what an
agent needs around it: the [agent skills](/docs/agent-skills) to install and read first, the
project's own `AGENTS.md` to follow, a component to add beside the starter page's button, the
checks to run, and to stop and ask you where a step fails instead of working around it.

## A new project

[Get Code](/create), on the Create page, writes the command for the project you choose:
the framework, its template, the base, the icon library, whether the app stands alone or in a
Turborepo or a Vite+ monorepo, what lints, formats and type-checks it, and the folder it is
created in. One command, for npm, pnpm,
Yarn, Bun, Deno (except in a Turborepo) or Vite+'s `vp`:

<!-- ::install run="@kirana-style/registry init --template @kirana/vite-react--none--eslint my-app --framework react --base kirana --preset k17w5DhWVc" -->

`init --template` fetches the skeleton from this registry's templates, installs it with the
package manager you ran it with, and installs the design system in your design, wired in. The
skeleton is the app as Kirana's own example for that framework has it (its Vite, Next.js or
Angular configuration, Kirana's plugin, a welcome page), with the `@/*` alias mapped, `dev`,
`build` and `typecheck` scripts, and the tooling you chose with its `lint` and `format`
scripts, Kirana's rules included. In a monorepo the app is `apps/web` and the components go
into `packages/ui`.

`my-app` in the command is the folder the project is created in and the name its
`package.json` takes. Write `.` there to create it in the folder you are in, which must be
empty: the project is then named after that folder. A new clone counts as empty, since `.git`
and the folders editors and coding agents keep (`.vscode`, `.zed`, `.claude`, `.agents` and
the like) are left alone.

`k17w5DhWVc` is the default design, on React with Kirana Primitives. A [preset code](/docs/presets) holds every axis of a design in
a few characters. `--pointer` gives the buttons a pointer cursor and `--rtl` sets the page
right to left: each writes its attribute on `<html>`
([Button](/docs/components/button#cursor), [Right to left](/docs/design-system/rtl)). The
project gets that design alone, its style's values and its colours; `--all-designs` keeps
every design, for a design picker of your own
([Colours and theming](/docs/design-system/theming#in-your-project)).

A project Vite+ checks can come with a CI workflow: `--with ci` writes
`.github/workflows/ci.yml`, which runs `vp run prepush` (the task the push hook runs: check,
styles, typecheck and build) on GitHub Actions for every push to `main` and every pull
request. Get Code has it as a switch once you choose Vite+. Without the flag no workflow is
written.

Every skeleton is listed at
[`r/templates/index.json`](https://ui.kirana.style/r/templates/index.json), by
its name: `<template>--<monorepo>--<tooling>`. `init --template <example>` still starts
from one of [Kirana's examples](https://github.com/kirana-style/kirana/tree/main/packages/kirana/examples)
as they are, with their `build` script alone:

<!-- ::install run="@kirana-style/registry init --template vite-react my-app --preset k17w5DhWVc" -->

## A project you have

In a project with a `package.json`, add the registry package and run `init`:

<!-- ::install dev="@kirana-style/registry" exec="kirana-style ui init" -->

`init` works on an app that already uses Kirana and on one that does not:

- it sets Kirana up where the project lacks it;
- it maps the `@/*` alias in `tsconfig.json` when the project has none, and tells
  Vite to read it;
- it installs the design system and wires it in: its configuration in
  `kirana.config.ts`, its reset beside Kirana's stylesheet, and its styles on
  `<html>`, which carry `lib/brand.ts`, a theme of the project's own that no
  command writes again ([Colours and theming](/docs/design-system/theming#your-theme)).

What it cannot change safely, it prints as a step to do by hand. A template's own
styles for `:root` and `body` (Vite's `src/index.css`) still apply over the design
system's: remove them, as you would for shadcn/ui.

## Then add components

<!-- ::install exec="kirana-style ui add button dialog" -->

Each component comes with the ones it needs, and its files land under
`@/components/ui`. [kirana-style ui](/docs/cli) has every command.

## What a new project has

A new project opens on a starter page that shows the design it was installed with: a title in
the heading font, the body font under it, two soft glows of its primary and a chart colour behind
them, three first steps (add a component, change the design, install Kirana's editor extension),
and every colour of the design as a strip of dots. Its header links to these docs and to Kirana
on GitHub, and has a colour-mode menu (Light, Dark, System) drawn as the design's menus are,
solid, inverted or translucent, which keeps the choice in a cookie
([Dark mode](/docs/design-system/dark-mode) explains it). The page is the same on every
framework. It is six files of yours to change or delete, written with the tokens, the scales and
the Button's styles (the `button` item, which `init` adds), so it follows `ui preset`:

| File                         | Holds                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `components/home.tsx`        | the page's markup: `Home.vue`, `Home.svelte` or Angular's `home.ts` elsewhere |
| `components/home.styles.ts`  | its styles, each value a token or a scale                                     |
| `components/home.content.ts` | its words and links                                                           |
| `components/home.menu.ts`    | the colour-mode menu's behaviour, as plain DOM handlers                       |
| `components/home.icons.ts`   | its few icons, drawn there until a component brings the design's icon library |
| `lib/theme.ts`               | the colour mode: the cookie, and the script that applies it before paint      |

They sit under the template's source folder (`src`; `app` on React Router and Nuxt, the root on
Next.js, `resources/js` on Laravel), with Kirana's mark as the favicon. Your theme, `lib/brand.ts`,
is beside the design system's `lib/kirana/` (in `packages/ui` in a workspace), written by `init`.

A project started from a template says how it works in two files at its root:

| File        | For                                                                                     |
| ----------- | --------------------------------------------------------------------------------------- |
| `README.md` | you: the scripts, how to add a component, where the components and the tokens are       |
| `AGENTS.md` | a coding agent: the skills to read, the rules for styles, tokens and states, the checks |

Both name every command in the package manager that started the project. Run these after a
change, in this order; all of them pass on a new project:

<!-- ::install script="format styles lint typecheck build" -->

`styles` is `kirana-style check`, Kirana's own reading of every style. At a workspace's root it
checks each package that has a `kirana.config.ts`, under its own.

It also has a `.vscode/` folder: `extensions.json` recommends Kirana's extension and the one for
the tooling you chose, and lists the ones that would format or lint the same files a second time
(and Tailwind's) as unwanted; `settings.json` formats on save with the project's formatter and
shows Kirana's summary after each `sx` whole.

The rules both files hold, in short:

- **Add a component with `kirana-style ui add`**, never by pasting its code.
- **Styles are `css()` handles passed as `sx`.** No `className`, no Tailwind.
- **Values are tokens and scales** (`theme.primary`, `space[4]`, `fontSize.sm`) from
  `lib/kirana`.
- **A state is a typed key** from `@kirana-style/states`, never a hand-written attribute:
  [Writing a style](/docs/kirana/writing-a-style#states) says why.
- **Dark mode is `data-mode` on `<html>`**: [Dark mode](/docs/design-system/dark-mode).

## Frameworks and templates

| Framework | Base                                           | Template                                                                                           | Components     |
| --------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------- |
| React     | Kirana Primitives, Base UI, React Aria, UI SDK | `vite-react`, `tanstack-start`, `react-router`, `next-turbopack`, `astro-react`, `laravel-inertia` | 79, 64, 61, 64 |
| Vue       | Kirana Primitives, Ark UI, Reka UI, UI SDK     | `vite-vue`, `nuxt`                                                                                 | 78, 61, 61, 61 |
| Svelte    | Kirana Primitives, Ark UI, Bits UI, UI SDK     | `vite-svelte`, `sveltekit`                                                                         | 78, 61, 60, 61 |
| Solid     | Ark UI                                         | `vite-solid`, `solid-start`, `tanstack-start-solid`                                                | 61             |
| Solid     | Kirana Primitives or UI SDK (Solid 2)          | `vite-solid2`                                                                                      | 78, 61         |
| Angular   | Kirana Primitives, NG Primitives, UI SDK       | `analog-angular`, `angular-cli`                                                                    | 78, 62, 62     |

The Svelte components need Svelte 5.56 or later: they declare a value in their markup with a
declaration tag (`{const label = $derived(…)}`) and attach the carousel's Embla with `{@attach}`,
where Svelte 5.62 deprecates `{@const}` and `use:`.

Kirana Primitives has fifteen components no other base has, Rating, Tree, Color Picker and Tour
among them; [Components](/docs/components) shows where each one is. Every base has the blocks and
the charts too. Each template is named after Kirana's
example it was built from; `--framework` and `--base` tell `init` which components to
install where the project does not say. Astro's components are React islands
(`client:load`); Laravel's skeleton is the smallest Laravel app that serves one Inertia page
(`composer install` and `php artisan key:generate` set the PHP side up, `vite build` needs
none of it).

Solid on Kirana Primitives and on UI SDK run on Solid 2 (`solid-js` 2 with `@solidjs/web`), which
their headless libraries' Solid packages need. Solid on Ark UI and Solid's other templates
are on Solid 1. So those two bases install into `vite-solid2`, Kirana's Vite + Solid 2
example, and Get Code offers that template with them alone.

A command that names no base, neither with `--base` nor in its preset, takes the
registry's default: Kirana Primitives on every framework, and on Solid the first base
that runs on the project's Solid, Kirana Primitives on Solid 2 and Ark UI on Solid 1.

UI SDK's Angular package ships plain modules, not the Angular Package Format, which Analog's
build links from `@analogjs/vite-plugin-angular` 3.2.1 on, the release the `analog-angular`
template installs; on an older one, a built page using a UI SDK component would ask for
Angular's runtime compiler. The Angular CLI links every package itself.

Where a template has no file that renders `<html>`, `init` sets the document up the
framework's way. On Nuxt it puts the attributes and `:sx="htmlStyles"` on the `<Html>` in
`app/app.vue`. On SvelteKit it imports the reset and the fonts in `src/routes/+layout.svelte`
and writes `src/hooks.server.ts`, which gives every page's `<html>` the design system's
styles. On the Angular CLI it lists the stylesheets and the fonts in `angular.json`'s
`styles`, after Kirana's, and sets `<html>`'s classes in `src/document.ts`, which `main.ts`
imports.

## Monorepos

A skeleton can put the app in a workspace, as `apps/web`, with the components in
`packages/ui` (`@workspace/ui`), as shadcn/ui's monorepo has them: `init` runs in the app
with `--workspace packages/ui`, makes the package a Kirana project, and maps
`@workspace/ui/*` in both, so the app imports `@workspace/ui/components/button`. Every later
`ui add` from the app installs into the package.

- **Turborepo**: `turbo.json` with `build`, `dev` and `typecheck` tasks, which the root's
  scripts run across the workspace; `lint` and `format` run at the root, whose configuration
  reads every package. Turborepo reads the package manager from the root's `packageManager`,
  which `init` fills with the one that ran it.
- **Vite+ monorepo**: the root's `vite.config.ts` holds the format and lint settings,
  `vp run -r build` builds every package and `vp check` formats, lints and type-checks the
  workspace. A Vite+ project runs with `vp`, and Get Code locks its commands to it.

A project Vite+ checks, alone or as a monorepo, also has:

| What                            | Where                                                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| The scripts, as `vpr <script>`  | `vpr dev`, `vpr format`: at a monorepo's root `vp dev` is Vite+'s own dev server, not the script. `vpr dev` starts every app, `vpr dev:web` one  |
| One task for the checks         | `vpr prepush`: `check`, `styles`, `typecheck` and `build`, from `run.tasks` in the root's `vite.config.ts`                                       |
| Git hooks                       | `.vite-hooks/`: a commit formats and lints what is staged (`vp staged`), a push runs `prepush`; `vp config`, the `prepare` script, installs them |
| The Node.js and package manager | `.node-version`, and `packageManager` in `package.json`, which `init` fills with the one that started the project                                |
| A component added from the root | `vp -C apps/web exec kirana-style ui add button` in a monorepo, with no `cd`                                                                     |

## Lint, format and types

Each skeleton comes with one of four toolings, each carrying Kirana's rules (the compiler's
diagnostics where the code is written, `sx` last, no `className` beside `sx`, nothing
unused):

| Tooling           | Lint                                                            | Format   |
| ----------------- | --------------------------------------------------------------- | -------- |
| ESLint + Prettier | ESLint with `@kirana-style/eslint-plugin`                       | Prettier |
| Oxlint + Oxfmt    | Oxlint with the same plugin                                     | Oxfmt    |
| Biome             | Biome with `@kirana-style/biome-plugin`                         | Biome    |
| Vite+             | `vp check`: Oxlint with the plugin, Oxfmt and TypeScript in one |          |

The type check is each package's own `typecheck` script (`tsc`, `vue-tsc`, `svelte-check`,
`nuxt typecheck`), which the root runs in a workspace. The installed components compile with
TypeScript's `strict` and `exactOptionalPropertyTypes` on, so a project may turn on either. Vite+, as a tooling or a monorepo,
goes with Vite's build: not with Next.js's, React Router's, Nuxt's, Astro's or the Angular
CLI's, each with a command of its own over Vite or none. SvelteKit takes Vite+ as a monorepo
only: `svelte-check` reads the app's Vite config for the Svelte plugin and cannot load Vite+'s,
so the app's config stays Vite's and the root checks the workspace. A Vite+ monorepo is checked by Vite+ alone, and a Turborepo runs one of the
other three. The rules are set as Kirana UI's own repository runs them on the registry, which the
installed components pass: `no-dark-variant` off (a few ports keep shadcn/ui's
`prefers-color-scheme` on purpose) and the compiler's `relation-unused` ignored (a relation
one component anchors is read by another you may not have installed); Biome's recommended
rules less the fifteen the ports trip as shadcn/ui's code does (a span with `role="link"`, an
index key, `import * as React` read for types …), listed in its `biome.json`.

Two of Kirana's rules are a project's own policy and stay off: `restricted-properties` (its
list is yours) and `use-logical-properties`. If you turn the second on, leave the installed
components out of it: they keep shadcn/ui's physical sides where shadcn/ui does (a dialog
centred with `left: 50%`, a sheet pinned to the side it opens from, the right-to-left examples),
so they behave in a right-to-left page as shadcn/ui's do.

```js
// eslint.config.js: after the Kirana preset
{ files: ["src/components/ui/**"], rules: { "kirana/use-logical-properties": "off" } }
```

Every command that writes files runs your formatter on them (Vite+, Biome, Oxfmt or Prettier, the
one the project lists; `--no-format` skips it), so `format:check` passes on a new project and
after `ui preset`. Formatting a component yourself is safe too: `ui add`, `ui update` and `ui preset` compare a
file with its formatting set aside, and say "kept as the project has them" for one that differs
only so. Only a change you made stops them.

On every change to Kirana UI's repository, CI starts twenty skeletons with Get Code's own command
from an empty folder: every framework on each of its bases, across the templates, the toolings
and both monorepos. Each gets its components (a cross-section on React, almost all of them on the
other frameworks), then its `format`, `lint`, `typecheck` and
`build` scripts run, it moves to another design with `ui preset` and back, and its lockfile is
checked. Every other skeleton, each with a
base, a style and an icon library, is installed weekly.

An icon is your icon library's own component where the library has a package for
your framework. Where it has none, `ui add` writes the icon into the file as an
inline `<svg>`, read from the library's published data, with the library's licence
notice in a comment. `init` installs no icon package: the first component that draws
an icon brings it, and [Icons](/docs/design-system/icons#packages) names each
library's package per framework, to install it yourself for an icon of your own
before then.

## The fonts

The design's font is a variable token, so every component follows it, but the
font's files come from an item per family, `font-<name>`, which installs its
package and imports its stylesheet once, after Kirana's. `init` with a preset
installs the families the preset names; for the default, Inter:

<!-- ::install exec="kirana-style ui add font-inter" -->

A project that loads Kirana's stylesheet through PostCSS (Next.js's `@kirana;`)
is told to add the import by hand. The [fonts](/docs/design-system/fonts) page
names every family's item.
