/**
 * What a new project says of itself: the README a person reads first and the `AGENTS.md` a coding
 * agent does. Both are written for the project's own choices (its framework, where the app sits,
 * what checks it), and name every command as `{run}`, `{exec}` and `{dlx}`, which `init` writes in
 * the package manager that starts the project (`SUBSTITUTED` lists them for it).
 *
 * They hold the rules a project is built by, in a few lines each: the skills and the site's docs
 * have the rest. A rule changed here changes in `skills/kirana-ui/SKILL.md` too.
 */
import type { AppSkeleton } from "./app.ts"
import { PROJECT, SITE, WORKSPACE } from "./catalog.ts"
import type { Monorepo, Tooling } from "./catalog.ts"
import { commandLines } from "./commands.ts"
import { SKILLS } from "./prompt.ts"
import { STARTER_COMMANDS, STARTER_CONTENT } from "./starter.ts"

/** The files of a project whose text names the package manager's commands. */
export const SUBSTITUTED = ["README.md", "AGENTS.md"]

/**
 * What `init` writes the package manager's commands into, from the project's root: `SUBSTITUTED`
 * and the starter page's words, at `prefix` (the app's folder in a workspace).
 */
export function substituted(app: AppSkeleton, prefix = ""): string[] {
  const content = Object.keys(app.files).find((path) =>
    STARTER_CONTENT.test(path)
  )
  return [...SUBSTITUTED, ...(content ? [prefix + content] : [])]
}

/**
 * The checks, as the project's scripts name them, in the one order every text gives them (this
 * file, Copy Prompt's and the skill's): `format` first, then `styles` (Kirana's own check of every
 * style), the tooling's lint, the types and the build.
 */
export const CHECKS: Record<Tooling, readonly string[]> = {
  eslint: ["format", "styles", "lint", "typecheck", "build"],
  oxlint: ["format", "styles", "lint", "typecheck", "build"],
  biome: ["format", "styles", "lint", "typecheck", "build"],
  "vite-plus": ["format", "styles", "check", "typecheck", "build"],
}

/** The starter page's file, as each framework names it (`starter.ts`). */
const STARTER_PAGES: Record<AppSkeleton["framework"], string> = {
  react: "home.tsx",
  vue: "Home.vue",
  svelte: "Home.svelte",
  solid: "home.tsx",
  angular: "home.ts",
}

/** Each headless library's entry of `@kirana-style/states`, which is not the base's own name. */
const STATES =
  "`base-ui`, `react-aria`, `ark-ui`, `reka-ui`, `bits-ui`, `ui-sdk`, `ng-primitives` or `kirana-ui`"

/** The site's guide to a light, dark and system switch, which the rule on dark mode names. */
const DARK_MODE_GUIDE = `${SITE}/docs/design-system/dark-mode`

type Project = { app: AppSkeleton; monorepo: Monorepo; tooling: Tooling }

/**
 * A script, a binary the project has and a package run once, as the project runs them. One Vite+
 * checks is run with Vite+ (Get Code starts it with `vp` alone): `vpr <script>` (`vp dev` would be
 * Vite+'s own dev server, not the script), and in its monorepo a binary of the app from the root,
 * `vp -C apps/web exec …`, with no `cd`. Every other project gets the placeholders `init` fills in
 * for the package manager that starts it, a binary of a workspace's app after a `cd` into it.
 */
const runner = ({
  monorepo,
  tooling,
}: Pick<Project, "monorepo" | "tooling">) => {
  const app = `apps/${PROJECT.app}`
  if (tooling === "vite-plus")
    return {
      run: (script: string) => `vpr ${script}`,
      exec: (command: string) =>
        monorepo === "none"
          ? commandLines([{ exec: command }], "vp")[0]!
          : `vp -C ${app} exec ${command}`,
      dlx: (command: string) => commandLines([{ run: command }], "vp")[0]!,
      enter: [] as string[],
    }
  return {
    run: (script: string) => `{run} ${script}`,
    exec: (command: string) => `{exec} ${command}`,
    dlx: (command: string) => `{dlx} ${command}`,
    enter: monorepo === "none" ? [] : [`cd ${app}`],
  }
}

const block = (lines: readonly string[]) =>
  `\`\`\`sh\n${lines.join("\n")}\n\`\`\``

/** Where things are, by the project's layout. */
function places({ app, monorepo }: Project) {
  const workspace = monorepo !== "none"
  const source =
    app.source === null || app.source === "." ? "" : `${app.source}/`
  return {
    workspace,
    app: workspace ? `apps/${PROJECT.app}` : ".",
    components: workspace
      ? `${WORKSPACE.uiPath}/src/components`
      : `${source}components/ui`,
    design: workspace
      ? `${WORKSPACE.uiPath}/src/lib/kirana`
      : `${source}lib/kirana`,
    importComponent: workspace
      ? `${WORKSPACE.ui}/components/button`
      : "@/components/ui/button",
    importTokens: workspace
      ? `${WORKSPACE.ui}/lib/kirana/tokens`
      : "@/lib/kirana/tokens",
    // Where `init` writes the `ui` settings and the lockfile: the package the components are in.
    settings: workspace ? `${WORKSPACE.uiPath}/` : "",
    // The starter page's files, the app's own (`starter.ts`): Nuxt keeps them in `app/`.
    starter: `${workspace ? `apps/${PROJECT.app}/` : ""}${app.source === null ? "app/" : source}`,
    // The project's own theme, which the design system's item writes beside `lib/kirana`: in the
    // components' package in a workspace.
    brand: workspace
      ? `${WORKSPACE.uiPath}/src/lib/brand.ts`
      : `${app.source === null ? "app/" : source}lib/brand.ts`,
    page: STARTER_PAGES[app.framework],
  }
}

/**
 * The starter page's words with its commands written as the README writes them, from the project's
 * root: in a workspace, `vp -C` into the app on Vite+'s and `cd` into it on a Turborepo; the
 * package manager's own command (`{exec}`) is `init`'s to write, the file being in `SUBSTITUTED`'s
 * company (`starterSubstituted`).
 */
export function starterCommands(content: string, project: Project): string {
  const { exec, enter } = runner(project)
  const from = (command: string) => [...enter, exec(command)].join(" && ")
  return content
    .replace(STARTER_COMMANDS.add, from("kirana-style ui add card"))
    .replace(STARTER_COMMANDS.preset, from("kirana-style ui preset <code>"))
}

/** The README of a single app; a workspace's root has its own, with these sections after it. */
export function readme(project: Project, lead: string): string {
  const { tooling } = project
  const { run, exec, dlx, enter } = runner(project)
  const at = places(project)
  const add = exec("kirana-style ui add button dialog")
  const vitePlus = tooling === "vite-plus"
  // `{name}` is the project's name, which `init` writes as it names the package.
  return `# {name}

${lead}

## Run it

${block([run("dev"), run("build")])}

## Check it

Run these in this order after a change. All of them pass in a new project:

${block(CHECKS[tooling].map(run))}

\`styles\` is \`kirana-style check\`: it reads every style and names the fix for each problem.${
    vitePlus
      ? `
\`${run("prepush")}\` runs every check after \`format\` as one task. Git runs them for you once the
project is a repository: \`vp config\` (the \`prepare\` script, on every install) installs the hooks
in \`.vite-hooks/\`, which format and lint what a commit stages and run \`prepush\` before a push.`
      : ""
  }

Every \`kirana-style ui\` command that writes files runs the project's formatter on them
(\`--no-format\` skips it), so \`format\` is for your own changes. A file that differs only in
formatting still counts as unchanged to \`ui add\`, \`ui update\` and \`ui preset\`.

## Add components

${block([...enter, exec("kirana-style ui search <query>"), add])}

A component is source in your project, yours to edit: its markup in \`${at.components}\`
(\`import { Button } from "${at.importComponent}"\`), its look in the \`*.styles.ts\` beside it. The
design system (tokens, scales, the document's styles) is \`${at.design}\`, which the registry
rewrites. Change the whole design with \`${exec("kirana-style ui preset <code>")}\`, the code from
${SITE}/create, and give it colours, fonts, a text size or corners of your own in
\`${at.brand}\`, which \`init\` wrote and no command writes again.

## Write styles

Styles are Kirana's: a \`css()\` handle passed as \`sx\`, compiled to plain CSS at build time. No
Tailwind, no \`className\`.

- **Values are tokens and scales**: \`theme.primary\`, \`radius.md\`, \`space[4]\`, \`fontSize.sm\`,
  from \`${at.importTokens}\` and the \`scales\` beside it.
- **A state is a typed key** from \`@kirana-style/states/<library>\`, the entry for this project's
  base (${STATES}):
  \`[Switch.Root.checked]\` on Base UI, \`[Switch.Root.state.checked]\` on Ark UI. Never a
  hand-written \`"[data-checked]"\`. A misspelt key fails the type check; a misspelt string passes
  every check and never applies.
- **Dark mode is the colour scheme**: every colour is a \`light-dark()\` pair, and \`data-mode\` on
  \`<html>\` (\`light\`, \`dark\`, or \`system\` or left out for the system's) chooses. A light, dark
  and system switch that remembers the choice: ${DARK_MODE_GUIDE}
- \`${run("styles")}\` reads every style and names the fix for each problem.

## Your editor

\`.vscode/\` recommends Kirana's extension (what a style compiles to on hover, a summary after each
\`sx\`, the diagnostics as you type) and the one for this project's formatter, which formats on
save. VS Code and the editors built on it offer to install them when the folder opens.

## With a coding agent

\`AGENTS.md\` holds the rules for one. Give it the skills too:

${block(SKILLS.map(({ source, skill }) => dlx(`skills add ${source} --skill ${skill} --yes`)))}

Docs: ${SITE}/docs (each page has a \`.md\` twin, and ${SITE}/llms.txt lists them).
`
}

/** `AGENTS.md`: what a coding agent reads before it writes anything here. */
export function agentsGuide(project: Project): string {
  const { app, tooling } = project
  const { run, exec, dlx, enter } = runner(project)
  const at = places(project)
  const vitePlus = tooling === "vite-plus"
  return `# Working in this project

This project uses Kirana UI: shadcn/ui's components on Kirana (compiled \`css()\` styles, no
Tailwind), installed into the project as source. Read this file, then the skills, before you write
any interface.

## Skills

${block(SKILLS.map(({ source, skill }) => dlx(`skills add ${source} --skill ${skill} --yes`)))}

Read \`kirana-ui\` (the components) and \`kirana\` (the styles) first. When the project's base is
Kirana Primitives (\`base: "kirana"\` in \`${at.settings}kirana.config.ts\`), add \`kirana-ui-primitives\` from
\`kirana-style/kirana-ui\` the same way.

## Kirana UI's MCP server

\`kirana-style ui mcp\` gives an assistant the project's registries as tools: search, an item's
files and what installing it brings. ${
    at.workspace
      ? `Start it at the root, where an assistant keeps its servers: it reads the app, \`${at.app}\`.`
      : "Start it in this folder."
  }

${block([vitePlus ? commandLines([{ exec: "kirana-style ui mcp" }], "vp")[0]! : "{exec} kirana-style ui mcp"])}

An assistant's server list (Claude Code's \`.mcp.json\`) takes that line as its command and
arguments. The add command it gives is the one under Rules.

## Where things are

| What | Where |
| --- | --- |
| The framework, base and design | \`${at.settings}kirana.config.ts\` (\`ui\`), \`kirana-style.lock.json\` beside it |
| The components | \`${at.components}\`, imported as \`${at.importComponent}\` |
| Tokens, scales, the document's styles (the registry's: never edit them) | \`${at.design}\` |
| Your theme: colours, fonts, the text's scale, the corners' radius, on \`<html>\` | \`${at.brand}\` |
| The starter page, yours to replace | \`${at.starter}components/${at.page}\`, with \`home.styles.ts\`, \`home.content.ts\`, \`home.menu.ts\` and \`home.icons.ts\` beside it (its icons are drawn there until a component brings the icon library: import from that package then) |
| The colour mode (a cookie, applied before paint) | \`${at.starter}lib/theme.ts\` |
| The icon library's package (\`ui.iconLibrary\`) | installed by the first component that draws an icon, not by \`init\`: for an icon of your own before that, install the one ${SITE}/docs/design-system/icons#packages names for this framework |

## Rules

1. **Add a component with the CLI, never by pasting its code.**${enter.length ? ` From \`${at.app}\`:` : ""}
   \`${exec("kirana-style ui add <item>")}\`. Find one with \`ui search <query>\`, read one with
   \`ui view <item>\`. Never invent a component or a prop.
2. **Styles are \`css()\` handles passed as \`sx\`.** Never \`className\`, a Tailwind string,
   \`cn()\` or a \`dark:\` variant.
3. **Values are tokens and scales** from \`${at.importTokens}\` and the \`scales\` beside it
   (\`theme.primary\`, \`radius.md\`, \`space[4]\`, \`fontSize.sm\`). An installed style module has
   its design's lengths written out and its text sizes on \`fontSize\`; in a style of your own, use
   the scales. To change what a token holds (a colour, a family, the text's scale, the radius),
   edit \`${at.brand}\`, never \`${at.design}\`.
4. **A state is a typed key** from \`@kirana-style/states/<library>\`, the entry for this project's
   base (${STATES}):
   \`[Switch.Root.checked]\` on Base UI, \`[Switch.Root.state.checked]\` on Ark UI. Never a
   hand-written \`"[data-checked]"\`: a misspelt key fails the type check and
   \`kirana-style check\`, a misspelt string passes both and never applies.
5. **A component from a package does not read \`sx\`** (an icon, a router's link)${
    app.framework === "react"
      ? `: spread
   \`{...styleProps(handle)}\`, \`props as styleProps\` from \`@kirana-style/core\``
      : ": the `kirana` skill says how this framework passes it a style"
  }.
6. **Dark mode is \`data-mode\` on \`<html>\`** (\`light\`, \`dark\`, or \`system\` or left out for the
   system's). Every colour is a \`light-dark()\` pair; never write one colour for both modes. Asked
   for a light, dark and system switch, follow the guide and do not write your own (the choice
   in a cookie, which a server reads in its step 6, so the page arrives in the reader's mode):
   ${DARK_MODE_GUIDE}.md
   This project has its cookie and before-paint script already (\`${at.starter}lib/theme.ts\`):
   build on them.
7. **An installed component is the project's to edit**, in its own file. When \`ui add\` stops on
   one the project changed (\`!\`), pass \`--keep\`: that file stays and the rest is written. Never
   \`--overwrite\` one without running \`ui diff\` first.

## Checks

After every change, in this order. All must pass:

${block(vitePlus ? [run("format"), run("prepush")] : CHECKS[tooling].map(run))}

${
  vitePlus
    ? `\`prepush\` is one task for ${CHECKS[tooling]
        .slice(1, -1)
        .map((name) => `\`${name}\``)
        .join(
          ", "
        )} and \`${CHECKS[tooling].at(-1)}\`, the one the push hook runs.
\`styles\` is \`kirana-style check\` over every style.`
    : `\`styles\` is \`kirana-style check\` over every style.`
}${
    at.workspace
      ? ` From the root it checks each package under its own \`kirana.config.ts\`.`
      : ""
  }

Every \`kirana-style ui\` command that writes files formats them with the project's formatter. A
file that differs only in formatting still counts as unchanged to \`ui add\`, \`ui update\` and
\`ui preset\`. If a step fails, stop and show its output; do not change a version or silence a
diagnostic to get past it.

Docs written for agents: ${SITE}/llms.txt
`
}
