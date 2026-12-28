# kirana-style ui: the commands

Run through the project's package manager: `npx kirana-style ui …`, `bunx kirana-style ui …`,
`pnpm exec kirana-style ui …`. In a folder with no project yet, `npx @kirana-style/registry …`.
The command is `kirana-style`, never a bare `kirana`.

| Command            | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Use it when                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `init`             | Sets a project up: Kirana where it is missing, the `ui` settings in `kirana.config.*` (`--framework`, `--base`, `--registry @kirana=<url>/{name}.json`), the design system installed and wired in (its config, its reset, its styles on `<html>`). `--template <name> [dir]` starts a new project; `--preset <code>` its design; `--rtl`, `--pointer`; `--workspace <package>` in a monorepo. In a project set up already, `--base <base>` moves it to another base | a new project, adding Kirana UI to one, or another base |
| `add <item…>`      | Installs items and every item they need, at the project's aliases, packages included, each file's hash in `kirana-style.lock.json`                                                                                                                                                                                                                                                                                                                                  | adding a component, block, chart, font                  |
| `view <item…>`     | An item's frameworks and bases, files, styles and dependencies (`--json`)                                                                                                                                                                                                                                                                                                                                                                                           | before adding, to know what it brings                   |
| `search [query]`   | The registries' items whose name, title or description holds the query                                                                                                                                                                                                                                                                                                                                                                                              | finding whether a component exists                      |
| `diff [item…]`     | Each installed file the registry or the project changed, as lines                                                                                                                                                                                                                                                                                                                                                                                                   | before `update` or `--overwrite`                        |
| `outdated [item…]` | The installed items behind their registry                                                                                                                                                                                                                                                                                                                                                                                                                           | regular upkeep                                          |
| `update [item…]`   | Writes what the registry changed, keeps what the project changed; stops where both changed                                                                                                                                                                                                                                                                                                                                                                          | taking the registry's fixes                             |
| `remove <item…>`   | Deletes the files the project left as installed, unless another item needs them                                                                                                                                                                                                                                                                                                                                                                                     | dropping a component                                    |
| `preset <code>`    | Changes the project's design: every item placed again for it                                                                                                                                                                                                                                                                                                                                                                                                        | a new style, colours, radius, fonts                     |
| `validate <doc…>`  | Checks items, indexes and lockfiles: schema and every file's hash                                                                                                                                                                                                                                                                                                                                                                                                   | a lockfile that looks wrong                             |
| `mcp`              | A Model Context Protocol server over stdio: the registries, searching and viewing items, their files and the add command                                                                                                                                                                                                                                                                                                                                            | giving an AI assistant the registry as tools            |

Flags most commands take: `--dry-run` (print, write nothing), `--overwrite` (write over files the
project changed; run `diff` first), `--keep` (on `add`: keep the files the project changed, marked
`!`, and write the rest; `diff` then shows them against the registry's), `--no-check` (skip the `kirana-style check` it runs on what it
wrote; only to see the files, then check them), `--no-format` (skip the project's formatter, which
`init`, `add`, `update` and `preset` run on what they wrote).

Every command that writes files runs the project's formatter on them, and a file that differs only
in formatting counts as unchanged to `ui add`, `ui update` and `ui preset`.

To give an assistant the registry, register `npx kirana-style ui mcp` with it as a stdio server that
runs in the project's folder. In a workspace that is the root, where the assistant keeps its
servers: the server reads the app, `apps/web`, and the add command it gives is written for the root
(`vp exec kirana-style ui mcp` on Vite+). The project's `AGENTS.md` gives the line.

## What `add` writes

Files land at the project's aliases, each recorded with its hash in `kirana-style.lock.json`:
`@/components/ui/dialog.tsx` on React and Solid, `dialog.ts` on Angular (its parts are
directives: `Button`, used as `<button kuiButton>`), a folder with an `index.ts` on Vue and
Svelte (`@/components/ui/dialog/Dialog.vue`). Either way a part is imported from the item's name:
`import { Button } from "@/components/ui/button"`. Read the file `add` wrote for the parts and
props it exports. Packages install with the project's package manager.

`add` runs `kirana-style check` on what it wrote. A failure there is a real problem: read it.

An installed item the new one needs is updated with it when the registry has a newer version: `add`
names those first. To see that update apart, run the `ui update` that `--dry-run` ends with, commit
it, then add the item.

## A new project

The site's Get Code (`/create`) writes the exact command for the framework, template, base,
monorepo and tooling chosen:

```sh
npx @kirana-style/registry init --template @kirana/vite-react--none--eslint my-app \
  --framework react --base kirana --preset k17w5DhWVc
```

Its shape is `init --template @kirana/<template> my-app --framework <f> --base <b> --preset <code>`.
`my-app` is the new folder; `.` creates the project in the current folder, which must be empty.

A template's name is `<template>--<monorepo>--<tooling>`; every one is in
`r/templates/index.json`. Solid on Kirana Primitives and on UI SDK
needs Solid 2: its template is `vite-solid2`.

## Another base

Move a project to another base with `npx kirana-style ui init --base <base>`, never by editing
`ui.base` and adding each item again. It places every installed item on the new base, installs its
packages and names the ones only the old base needed. A file the project changed stops it, as it
stops `preset`: look at `--dry-run` first.

## Keeping up with the registry

`ui diff`, `ui outdated` and `ui update` compare with the registry; `update` keeps what the
project changed and stops where both changed. In a workspace they run in the app or at the root,
as `remove` and `preset` do: there they work on the project below that has items installed, and say
which (`in packages/ui`); `add` runs in the app. An item's version is made from its content
(`0.0.0-r8a782887`): it changes whenever the item does and says nothing of which is newer. One that
`outdated` names with no `file(s) changed` needs a package or an item the project lacks; those that
changed on another framework or base alone are counted in one line, and are not behind.

## With shadcn/ui's CLI

React's combinations, on every base, are also exported in shadcn/ui's format
(`/r/shadcn/`). `shadcn add
@kirana/button` copies the files but does not set Kirana up: run `kirana-style ui init` first.
Prefer `kirana-style ui`: it installs every framework, checks what it writes, and records hashes.

## Kirana's own commands, beside these

- `npx kirana-style check <paths>`: every diagnostic, with its code and a fix (`--format json`).
- `npx kirana-style trace <file>:<line> <property>`: which rule wins on an element, and why.
- `npx kirana-style export`: the design system's tokens, themes and recipes, by their names.
- `npx kirana-style doctor`: whether the engine, the packages and the wiring are right.

## The checks on Vite+ and in a workspace

The project's `styles` script is `kirana-style check`. It reads typed state keys and tokens; it
cannot tell a misspelt attribute string from a real one. In a workspace run it from the root: it
checks each package under its own `kirana.config.ts`, and says so when it compiled nothing.

A project Vite+ checks runs its scripts as `vpr <script>` (`vp dev` at a monorepo's root is
Vite+'s own dev server, not the script), has `styles`, `check`, `typecheck` and `build` as one
task, `vpr prepush`, which its push hook runs too, and reaches the app's binaries from the root
with `vp -C apps/web exec kirana-style …`, no `cd`.
