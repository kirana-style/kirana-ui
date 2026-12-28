---
title: Agent skills
description: Installable skills teach a coding agent to build with Kirana UI, to let an agent use the page safely, and to use the primitives underneath, with the commands, the rules and the mistakes that compile and still render wrong.
section: start
order: 6
keywords:
  [
    agent skills,
    skills.sh,
    ai,
    agents,
    claude code,
    cursor,
    codex,
    coding agent,
    mcp,
    agent bridge,
  ]
---

# Agent skills

A model's training data has shadcn/ui on Tailwind, not Kirana UI, so a coding agent left to
itself writes `className` strings, `cn()` and a `dark:` variant, and calls it Kirana UI. Kirana
UI's skills tell an agent how to work with it: what to read first, the commands, the rules per
framework and base, and what to run when something looks wrong.

<!-- ::install run="skills add kirana-style/kirana-ui" -->

The [`skills`](https://github.com/vercel-labs/skills) command installs them for the agent you use
(Claude Code, Cursor, Codex, OpenCode and the others it supports), in your project or globally with
`-g`; `npx skills add kirana-style/kirana-ui --skill kirana-ui` installs one, and `npx skills
update` keeps them current. Install Kirana's own skills beside them, for the styles every
component is written in:

<!-- ::install run="skills add kirana-style/kirana" -->

## What each one teaches

| Skill                  | When the agent loads it                                                                                        | What it carries                                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kirana-ui`            | the project has `kirana-style.lock.json` or the registry's components, or asks to add, theme or fix one        | reading the project first, the `kirana-style ui` commands, the rules, each framework's and base's spelling, tokens and dark mode, the pitfalls, testing, AI Elements  |
| `kirana-ui-agent`      | asked to let an AI agent read and use the page, or to add agent tools                                          | the [agent bridge](#the-agent-bridge), its policy and a person's confirmation, what to mark hidden or secret                                                          |
| `kirana-ui-primitives` | the project is on the Kirana Primitives base, or uses a headless primitive directly (`@kirana-ui/<framework>`) | the primitives' own skill, as their package ships it; the installed package has the same skill and its full reference, `node_modules/@kirana-ui/<framework>/llms.txt` |
| `kirana` (Kirana's)    | writing any style                                                                                              | `css()`, `sx`, tokens, the rules that cause real bugs, every diagnostic                                                                                               |

A project started from a template also has an `AGENTS.md` at its root: the same rules in a page,
with the project's own paths and scripts, which an agent reads before the skills are installed.
Copy Prompt installs `kirana-ui-primitives` too when the base is Kirana Primitives.

Each skill is short and keeps its detail in reference files the agent reads only when it needs
them. `kirana-ui`'s `SKILL.md` holds only what an agent needs before its first edit: the rules
that cause real bugs when broken, the commands to run first, and a line per reference saying when
to read it (the commands, each framework, tokens and dark mode, the known pitfalls, testing, the
chat runtimes). `kirana-ui-primitives`'s holds what is true of every primitive, and a reference per
family of components (overlays, menus and lists, form controls, tabs and carousels, the data grid
and sortable list, actions, the agent bridge, testing).

## The loop it follows

1. **Read the project.** The framework, the base and the design are in `kirana.config.*`'s `ui`
   settings and `kirana-style.lock.json`; `npx kirana-style ui view <item>` says what a component
   installs, and `npx kirana-style export` names the design system's tokens.
2. **Add, don't copy.** `npx kirana-style ui add <item>` installs a component with everything it
   needs and checks what it wrote. Nothing is pasted from shadcn/ui's site.
3. **Write styles as Kirana does.** `css()` handles passed as `sx` (`:sx` in Vue, `[sx]` on
   Angular), tokens for every colour and size, states as the base writes them.
4. **Check.** The project's `format` script first, then `styles` (`kirana-style check`), its
   lint, its type check and its build: the order its `README.md` and `AGENTS.md` give.
5. **Look**, in light and dark, and right to left if the project is. When a style compiles and
   looks wrong, `npx kirana-style trace <file>:<line> <property>` says which rule wins.

## Do and don't

| Do                                                                                      | Don't                                                                  |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `npx kirana-style ui add` a component                                                   | copy a component from shadcn/ui's site or a Tailwind project           |
| pass `sx`, edit the installed file                                                      | write `className`, Tailwind utilities, `cn()`, `clsx()` or `cva()`     |
| use the design system's tokens                                                          | hard-code a colour, or give one colour to both modes                   |
| change the design with `ui preset <code>`                                               | edit every file for a new style or colour                              |
| run `ui diff` before `ui update` or `--overwrite`                                       | edit `kirana-style.lock.json`, or overwrite a file the project changed |
| keep a menu's or a select's label inside its group                                      | leave a lone label (Base UI throws when the menu opens)                |
| pass `type="button"` on a trigger inside a form                                         | let a trigger submit its form                                          |
| set a theme, `dir` and colour scheme on `<html>`, or use `PortalProvider` for a section | expect a section's theme to reach the popups it opens                  |
| install one chat runtime's packages for an AI Elements chat                             | mix the AI SDK and TanStack AI in one chat                             |

## The agent bridge

On the Kirana Primitives base, an agent can also **use** the page: `createAgent` from
`@kirana-ui/<framework>/agent` reads it as components (a switch, a select, a dialog) by the roles,
states and names every part writes, and changes them through each component's own handlers, which
hear `source: "agent"` and may refuse.

- `allow` is your policy, asked for every step.
- `confirm` is a person's answer, asked for every action the page marks
  `data-agent-confirm="what it does"`: never `() => true`.
- `data-agent-hidden` keeps a part out of its sight, and `data-agent-secret` a value out of its
  reading.
- `undo()` and `undoSource("agent")` take an agent's changes back, and `stage()` shows them in the
  controls before they are kept.
- `agentTools` gives a model the bridge as tools; `registerTools` gives it to the browser's own
  agent (WebMCP), with its own `allow`.

The [primitives' docs](/docs/ai) have the whole API.

## An agent that installs components

`npx kirana-style ui mcp` is a Model Context Protocol server for an AI assistant: the project's
registries, searching and viewing items, their files and the add command, as tools. It is started
from the project's folder, where `@kirana-style/registry` is installed (`ui init` adds it). Most
assistants read their servers from a file in the project, such as Claude Code's `.mcp.json`:

```json title=".mcp.json"
{
  "mcpServers": {
    "kirana-ui": {
      "command": "npx",
      "args": ["kirana-style", "ui", "mcp"]
    }
  }
}
```

| Tool              | What it gives                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list_registries` | The project's registries, with its framework, base and icon library                                                                                                             |
| `search_items`    | The items whose name, title or description holds every word asked for (every item for an empty query), kept to the project's framework and base unless the call asks for others |
| `view_items`      | What an item is and what installing it brings                                                                                                                                   |
| `get_item_files`  | An item's files with their content, for a framework and base                                                                                                                    |
| `get_add_command` | The command that installs items here, with the project's package manager                                                                                                        |

It installs nothing by itself: the assistant runs the command `get_add_command` gives.

In a workspace (Get Code's Turborepo and Vite+ monorepo), start it at the root, where the
assistant keeps its servers. The root needs `kirana-style` alone: `@kirana-style/registry` is taken
from the app. On Vite+ the command is `vp exec kirana-style ui mcp`, which `.mcp.json` takes as `"command": "vp"`
with the rest as its `args`. The server reads the app, `apps/web`, which `list_registries` names as
`project`, and writes the add command for the root: `cd apps/web && npx kirana-style ui add
button`, or `vp -C apps/web exec kirana-style ui add button` on Vite+. The project's `AGENTS.md`
gives the server's command for its layout.

## With llms.txt

The skills and the [plain-text docs](/llms.txt) do different jobs. A skill is instructions an
agent loads by itself when the task matches; `llms.txt` and each page's markdown twin are
reference it reads when it needs to know more. The skills point to the pages instead of copying
them.
