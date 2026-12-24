# @workspace/create

What Get Code starts a project from, as data and pure functions, so the dialog, the site's build
and the install check agree and a new option is one entry.

| Module        | Holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog.ts`  | the frameworks and bases (the registry's), the templates per framework, the runtimes some templates and bases need (`RUNTIMES`: Solid 2, which Solid on ui-sdk and on Kirana Primitives need and `vite-solid2` is on), the monorepos, the toolings, the runners, the project's names and the site's URLs                                                                                                                                                                                                                                                                                                                                             |
| `choices.ts`  | `ProjectChoices`, the rules between them (`resolveChoices`, `templatesFor`, `basesFor`, `monoreposFor`, `toolingsFor`), the skeleton's id (`<template>--<monorepo>--<tooling>`) and `everySkeleton()`                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `apps/*.ts`   | one `AppSkeleton` per template: its files, manifest parts, scripts, type check and Vite config spec (with code of its own where a template needs a plugin it defines), built from Kirana's example of the same name with the starter page (`starter.ts`) in place of the probe                                                                                                                                                                                                                                                                                                                                                                       |
| `starter.ts`  | the page a new project opens on, on every framework: plain TypeScript shared by all (`home.styles.ts`, `home.content.ts`, `home.menu.ts`, `home.icons.ts`, `lib/theme.ts`: tokens and scales alone, no component and no icon library, since neither is installed when `init` ends) and the markup per framework (`reactStarter`, `vueStarter`, `svelteStarter`, `solidStarter`, `angularStarter`), Kirana's mark as the favicon, and `HEAD` for a static document; each text is the file as an installed project's own checks passed it, so a change is made in an installed project first (`KEEP=1 bun scripts/install-smoke.ts …`) and copied back |
| `tooling.ts`  | the ESLint + Prettier, Oxlint + Oxfmt, Biome and Vite+ layers: configuration files, scripts, packages, Kirana's rules as this repository runs them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `guide.ts`    | what a project says of itself: the `README.md` a person reads and the `AGENTS.md` a coding agent does, written for its choices (paths, scripts, the checks in their order) with the rules a project is built by; `{run}`, `{exec}` and `{dlx}` in them are filled by `init` (`kirana-template.substitute` in the root `package.json`)                                                                                                                                                                                                                                                                                                                |
| `monorepo.ts` | the Turborepo and Vite+ workspace roots around `apps/web`, with `packages/ui` (its manifest and tsconfig per framework) and the tooling at the root                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `compose.ts`  | `composeProject(skeleton, versions, options)`: every file of the project for a package manager (`options.manager`), deterministic                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `commands.ts` | the one command Get Code writes (`kirana-style ui init --template @kirana/<id>`, `--workspace packages/ui` in a workspace) and its line per runner                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `options.ts`  | a template's options, files `init --template … --with <name>` writes and otherwise leaves out: `ci`, a GitHub Actions workflow for a project Vite+ checks (`vp run prepush` on `setup-vp`); declared in the root `package.json`'s `kirana-template.options` and listed in the templates' index                                                                                                                                                                                                                                                                                                                                                       |
| `tar.ts`      | the tarball the site serves, which `init --template` unpacks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `versions.ts` | every package range the skeletons name, in one table                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

`scripts/templates.ts` (`vp run templates`) packs every skeleton into the site's static files, `r/templates/`
with `index.json` in Kirana's registry-templates schema (a Turborepo's root names `{packageManager}`
and its README `{run}` and `{exec}`, which `init` fills with the package manager that starts the
project; a workspace root's `kirana-template.project` names the app). Each archive is
for a package manager (`packedManagers`), which `init` takes by the index's `files`: `<id>.tgz` for
npm and Bun; `<id>.pnpm.tgz` with `pnpm-workspace.yaml` (a Turborepo's packages,
and `strictDepBuilds: false`, so an install with an unapproved build script finishes);
and `<id>.yarn.tgz` with `.yarnrc.yml`, which installs into `node_modules`. A
project Vite+ checks has no Yarn archive (Get Code runs it with `vp`), and a Vite+
monorepo, on pnpm whatever starts it, is packed once with the file; `scripts/install-smoke.ts`
(`vp run install`) runs Get Code's command against them, then `add` and the skeleton's `format`, `lint`,
`typecheck` and `build` scripts. An Analog project gets a page drawing the blocks `add` wrote, since
its type check and build read only its pages, and an Angular build is checked to have left no partial
declaration unlinked, which would ask for Angular's runtime compiler in the browser.

Each skeleton is packed in its own formatter's layout: `scripts/format-skeleton.ts` writes its files to a
folder, runs the tooling's formatter there with the skeleton's settings (Prettier, Oxfmt, Biome, or Oxfmt
with Vite+'s `fmt` options) and packs what it leaves, so a new project's `format:check` passes on what the
template wrote. Prettier and Biome are this repository's development dependencies, and Oxfmt is the one Vite+
carries; the step fails when Prettier is of another major than the skeletons'.

A project Vite+ checks (as its tooling, alone or in its monorepo) is run with Vite+ throughout:
`.node-version` (`NODE_VERSION`) and `packageManager` (filled by `init`) for `vp` to read,
`prepare: vp config` with `.vite-hooks/pre-commit` (`vp staged`) and `pre-push` (`vp run prepush`),
and in `vite.config.ts` the `staged` block and the `prepush` task over the `check`, `styles`,
`typecheck` and `build` scripts (`vitePlusOptions`). Its README and `AGENTS.md` write `vpr <script>`
and, in a monorepo, `vp -C apps/web exec …` from the root (`runner` in `guide.ts`).

What a project has in common with this repository is at this repository's version, filled in as the
skeletons are packed (`Versions` in `versions.ts`, read by `scripts/own-versions.ts`): Kirana, Vite+ and
its Vite, the Oxlint and Oxfmt it carries, Biome, Node.js and the CI workflow's actions. A pull request
that moves one here moves every new project with it; the other packages' ranges are `versions.ts`'s.
`bun scripts/skeleton-versions.ts` moves those to each package's newest release within its major, and names
the majors they do not take.

Every project has a `styles` script (`kirana-style check`; over `apps packages` at a workspace's
root, which has no `kirana.config.ts`) and a `.vscode/` for its tooling (`editorFiles`).

## Adding

- **A template:** an `AppSkeleton` in `apps/`, listed in `apps/index.ts`, its name in
  `catalog.ts`'s `TEMPLATES` and `TEMPLATE_LABELS`, its logo in the dialog's `TEMPLATE_ICONS`,
  its runtime in `TEMPLATE_RUNTIMES` when it is on a framework's other major (Solid 2's
  `vite-solid2`, whose packages are `versions.ts`'s `SOLID_2`, and `packages/ui`'s in
  `monorepo.ts`'s `UI_PACKAGE` under the runtime),
  `VITE_TEMPLATES` in `choices.ts` when `vite build` builds it (`source: null` where the framework
  maps `@/*` itself, as Nuxt does); then `bun scripts/install-smoke.ts
  <framework>-<base>-<style>@<template>--none--eslint` and the Installation page's table.
- **A tooling:** a case in `tooling.ts`'s `toolingLayer`, its name in `TOOLINGS` and
  `TOOLING_LABELS`, its packages in `versions.ts`, any rule between it and the monorepos in
  `toolingsFor`, its logo in the dialog; the install check with it on one framework.
- **A monorepo:** a branch in `monorepo.ts`'s `workspaceLayer` (the root's manifest with
  `kirana-template.project`, its tasks over `apps/*` and `packages/*`), its name in `MONOREPOS` and
  `MONOREPO_LABELS`, its rules in `monoreposFor` and `toolingsFor`.
- **A base on a framework's other major:** its runtime in `BASE_RUNTIMES`, and a template on it;
  the dialog and `resolveChoices` then offer the two only together.
- **A framework** (once the registry has one): its `packages/ui` needs in `monorepo.ts`'s
  `UI_PACKAGE`, its ESLint config and packages in `tooling.ts`, and a template.

Every combination is composed in the tests (`test/create.test.ts`), so a layer that breaks another's
assumptions shows there before the site builds.

## The prompt for a coding agent

`src/prompt.ts` (`agentPrompt`) writes Copy Prompt's text from the same choices: the one command
(`projectSteps`), the skills to install by name (the primitives' own on its base, `skillsFor`), the project's own `AGENTS.md` to follow, a first
component and the checks, each command in the runner's own spelling. Its first line names every
choice (the framework, the template, the base, where the app sits, what checks it), and a project
that reads right to left is told which provider gives its base the direction (`RTL_PROVIDERS`). The design it encodes takes
its framework and base from the choices, since a preset's code carries both. A change to the
command or to a skill's name changes the prompt with it; the test in `test/create.test.ts` holds
both.

## What every skeleton holds for a first run

A new project's own checks pass in the order its README names them (`CHECKS` in `guide.ts`:
`format`, `styles`, `lint`, `typecheck`, `build`), the one order `AGENTS.md`, Copy Prompt and the
skill give too, with nothing built first:

- a file a framework writes on `dev` and `build` and a type check needs comes with the skeleton
  (`generated` on its `AppSkeleton`: TanStack Start's `src/routeTree.gen.ts`, in the formatter's
  quotes, as the plugin's `router` options write it again), kept by git and skipped by the
  formatter and the linter, each by the file's own name;
- `format` runs first, for the project's own changes: every `kirana-style ui` command that writes
  files runs the project's formatter on them, and a file that differs only in formatting is
  unchanged to `ui add`, `ui update` and `ui preset`.

A rule changed in `guide.ts` changes in `skills/kirana-ui/SKILL.md` and the site's Installation page
in the same change.
