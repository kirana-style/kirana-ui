---
title: kirana-style ui
description: The commands that install, update and remove Kirana UI's components, and change a project's design.
section: start
order: 3
keywords:
  [
    cli,
    kirana-style ui,
    add,
    update,
    diff,
    remove,
    preset,
    lockfile,
    build,
    mcp,
  ]
---

# kirana-style ui

`kirana-style ui` copies components from a registry into your project, as
shadcn/ui's CLI does: the files become yours. It installs one source for every
framework, rewrites its imports to your aliases, adds the packages it needs, and
records what it wrote so it can update it later without losing your edits.

The commands live in `@kirana-style/registry`. In a folder with nothing installed
yet, run the package itself, `npx @kirana-style/registry <command>`: the same
commands under another name.

## Commands

| Command                           | Does                                                                                           |
| --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `kirana-style ui init`            | Sets a project up: Kirana, the aliases, the design system ([Installation](/docs/installation)) |
| `kirana-style ui add <item…>`     | Installs items and every item they need                                                        |
| `kirana-style ui view <item…>`    | Shows an item before you install it: its files, bases and packages                             |
| `kirana-style ui search [query]`  | Lists the registry's items, by name, title or description                                      |
| `kirana-style ui outdated`        | Lists installed items the registry has changed                                                 |
| `kirana-style ui diff [item…]`    | The lines between your files and what installing them now would write                          |
| `kirana-style ui update [item…]`  | Writes what the registry changed and keeps what you changed                                    |
| `kirana-style ui remove <item…>`  | Deletes an item's files you left as installed                                                  |
| `kirana-style ui preset <code>`   | Changes the project's design                                                                   |
| `kirana-style ui init --base <b>` | Moves a project to another base                                                                |
| `kirana-style ui validate <doc…>` | Checks registry items, indexes and lockfiles against their schemas                             |
| `kirana-style ui build`           | Builds a registry of your own from its sources                                                 |
| `kirana-style ui mcp`             | Serves your registries to an AI assistant (Model Context Protocol)                             |

In a project you have, `init`, `add`, `update`, `remove` and `preset` take `--dry-run`;
`init`, `add`, `update` and `preset` take `--overwrite` to replace a file you changed, and `add`
takes `--keep` to keep it and write the rest.

## Adding

<!-- ::install exec="kirana-style ui add select" -->

Each component's files land under your alias for their type, `@/components/ui` by
default, and its icons are drawn with your icon library: its own component where
the library has a package for your framework, an inline `<svg>` otherwise
([Icons](/docs/design-system/icons#packages)). Its packages are installed with
your package manager, your formatter runs on what was written, and Kirana checks
it. A component's file you
left as it was installed is replaced with the registry's. A file you changed stops
`add`, which marks it `!` and writes nothing: `--overwrite` replaces it with the
registry's, and `--keep` keeps yours and writes everything else. `ui diff` then
shows your lines against the registry's.

An item the new component only needs, already installed, is left as it is while
its registry has nothing new for it. Where the registry has a newer version,
`add` updates it too: it names those items first, and `--dry-run` ends with the
`ui update` that brings them up to date on their own.

## The lockfile

`kirana-style.lock.json` records each installed component: the registry it came
from, its version, the framework and base, and for each file two hashes, of the
registry's content and of what was written. Commit it: the two hashes are how
`outdated`, `diff` and `update` tell the registry's change from yours.

## Keeping up

<!-- ::install exec="kirana-style ui outdated" -->

`outdated` names each component the registry has changed, with its version then and
now. A version is made from the component's content, such as `0.0.0-r8a782887`, so it
changes exactly when the component does. It does not say which of two is newer.

| After the versions  | What changed                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `1 file(s) changed` | A file in your project. `ui diff button` shows the lines, `ui update button` writes them |
| Nothing             | What it needs: a package, or another component. `ui update button` installs it           |

A component has one version for every framework and base, so it also changes when only another
framework's files did. Such components are not behind, and are counted in one line:
`3 item(s) have a new version that changes nothing here`. `ui update` records it and writes no file.

`ui update` keeps a file you changed. Where the registry changed the same file it
writes nothing and names the file, until you merge it or pass `--overwrite`.

In a workspace, `outdated`, `diff`, `update`, `remove` and `preset` run in the app or
at the root, where they work on the project below that has components installed and
name it first (`in packages/ui`).

## Changing the design

<!-- ::install exec="kirana-style ui preset klmNKQS" -->

`preset` writes the design to `ui.design` in `kirana.config.ts`, sets its
attributes on `<html>`, and places every installed component again. The registry
carries each component's styles flattened for every style, so the project gets the
build for its new style, with only that style's values in it, and the design
system's colours built for every value, so it gets the new design's colours alone
([Colours and theming](/docs/design-system/theming#in-your-project)). A file you
changed stops it until you look, or pass `--overwrite`.

## Changing the base

<!-- ::install exec="kirana-style ui init --base kirana" -->

In a project that is set up, `init` with another `--base` moves it there, such as
from Base UI to Kirana Primitives. Every installed component is placed again on
the new base, with the same props wherever both bases have them, and its packages
are installed. The packages only the old base needed are named, for you to remove.
A file you changed stops it, as it stops `preset`: `--dry-run` shows what it would
write. Each component's page has a tab per base, with what differs.

## Kirana's reference

These are Kirana's commands, documented in full in
[Kirana's specification](https://github.com/kirana-style/kirana/blob/main/spec/12-tooling-and-dx.md#component-registry):
their flags and the registry format they read.
