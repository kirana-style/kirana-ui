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

/** The files of a project whose text names the package manager's commands. */
export const SUBSTITUTED = ["README.md", "AGENTS.md"]

/** The checks a tooling adds, as its scripts are named, in the order to run them. */
const CHECKS: Record<Tooling, readonly string[]> = {
  eslint: ["format", "lint", "typecheck", "build"],
  oxlint: ["format", "lint", "typecheck", "build"],
  biome: ["format", "lint", "typecheck", "build"],
  "vite-plus": ["format", "check", "typecheck", "build"],
}

type Project = { app: AppSkeleton; monorepo: Monorepo; tooling: Tooling }

/**
 * A script, a binary the project has and a package run once, as the project runs them: Vite+'s
 * own in its monorepo, else the placeholders `init` fills in.
 */
const runner = (monorepo: Monorepo) =>
  monorepo === "vite-plus"
    ? {
        run: (script: string) => `vp run ${script}`,
        exec: (command: string) => commandLines([{ exec: command }], "vp")[0]!,
        dlx: (command: string) => commandLines([{ run: command }], "vp")[0]!,
      }
    : {
        run: (script: string) => `{run} ${script}`,
        exec: (command: string) => `{exec} ${command}`,
        dlx: (command: string) => `{dlx} ${command}`,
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
  }
}

/** The README of a single app; a workspace's root has its own, with these sections after it. */
export function readme(project: Project, lead: string): string {
  const { monorepo, tooling } = project
  const { run, exec, dlx } = runner(monorepo)
  const at = places(project)
  const add = exec("kirana-style ui add button dialog")
  return `# ${PROJECT.directory}

${lead}

## Run it

${block([run("dev"), run("build")])}

## Check it

Run these in this order after a change. All of them pass in a new project once \`format\` has run:

${block(CHECKS[tooling].map(run))}

The installer writes the components in its own layout, so run \`format\` once after \`init\` and
after each \`ui add\`. A file that differs only in formatting still counts as unchanged to
\`ui add\`, \`ui update\` and \`ui preset\`.

## Add components

${block([
  ...(at.workspace ? [`cd ${at.app}`] : []),
  exec("kirana-style ui search <query>"),
  add,
])}

A component is source in your project, yours to edit: its markup in \`${at.components}\`
(\`import { Button } from "${at.importComponent}"\`), its look in the \`*.styles.ts\` beside it. The
design system (tokens, scales, the document's styles) is \`${at.design}\`. Change the whole design
with \`${exec("kirana-style ui preset <code>")}\`, the code from ${SITE}/create.

## Write styles

Styles are Kirana's: a \`css()\` handle passed as \`sx\`, compiled to plain CSS at build time. No
Tailwind, no \`className\`.

- **Values are tokens and scales**: \`theme.primary\`, \`radius.md\`, \`space[4]\`, \`fontSize.sm\`,
  from \`${at.importTokens}\` and the \`scales\` beside it.
- **A state is a typed key** from \`@kirana-style/states\` (\`[Switch.Root.checked]\`), never a
  hand-written \`"[data-checked]"\`. A misspelt key fails the type check; a misspelt string passes
  every check and never applies.
- **Dark mode is the colour scheme**: every colour is a \`light-dark()\` pair, and \`data-mode\` on
  \`<html>\` (\`light\`, \`dark\`, or left out for the system's) chooses.
- \`${exec("kirana-style check")}\` reads every style and names the fix for each problem.

## With a coding agent

\`AGENTS.md\` holds the rules for one. Give it the skills too:

${block(SKILLS.map(({ source, skill }) => dlx(`skills add ${source} --skill ${skill} --yes`)))}

Docs: ${SITE}/docs (each page has a \`.md\` twin, and ${SITE}/llms.txt lists them).
`
}

/** `AGENTS.md`: what a coding agent reads before it writes anything here. */
export function agentsGuide(project: Project): string {
  const { app, monorepo, tooling } = project
  const { run, exec, dlx } = runner(monorepo)
  const at = places(project)
  return `# Working in this project

This project uses Kirana UI: shadcn/ui's components on Kirana (compiled \`css()\` styles, no
Tailwind), installed into the project as source. Read this file, then the skills, before you write
any interface.

## Skills

${block(SKILLS.map(({ source, skill }) => dlx(`skills add ${source} --skill ${skill} --yes`)))}

Read \`kirana-ui\` (the components) and \`kirana\` (the styles) first. When the project's base is
Kirana Primitives (\`base: "kirana"\` in \`kirana.config.ts\`), add \`kirana-ui-primitives\` from
\`kirana-style/kirana-ui\` the same way.

## Where things are

| What | Where |
| --- | --- |
| The framework, base and design | \`kirana.config.ts\` (\`ui\`), \`kirana-style.lock.json\` |
| The components | \`${at.components}\`, imported as \`${at.importComponent}\` |
| Tokens, scales, the document's styles | \`${at.design}\` |

## Rules

1. **Add a component with the CLI, never by pasting its code.**${at.workspace ? ` From \`${at.app}\`:` : ""}
   \`${exec("kirana-style ui add <item>")}\`. Find one with \`ui search <query>\`, read one with
   \`ui view <item>\`. Never invent a component or a prop.
2. **Styles are \`css()\` handles passed as \`sx\`.** Never \`className\`, a Tailwind string,
   \`cn()\` or a \`dark:\` variant.
3. **Values are tokens and scales** from \`${at.importTokens}\` and the \`scales\` beside it
   (\`theme.primary\`, \`radius.md\`, \`space[4]\`, \`fontSize.sm\`). An installed style module has
   its design's sizes written out; in a style of your own, use the scale.
4. **A state is a typed key** from \`@kirana-style/states/<base>\` (\`[Switch.Root.checked]\`), never
   a hand-written \`"[data-checked]"\`: a misspelt key fails the type check and
   \`kirana-style check\`, a misspelt string passes both and never applies.
5. **A component from a package does not read \`sx\`** (an icon, a router's link)${
    app.framework === "react"
      ? `: spread
   \`{...styleProps(handle)}\`, \`props as styleProps\` from \`@kirana-style/core\``
      : ": the `kirana` skill says how this framework passes it a style"
  }.
6. **Dark mode is \`data-mode\` on \`<html>\`** (\`light\`, \`dark\`, left out for the system's). Every
   colour is a \`light-dark()\` pair; never write one colour for both modes.
7. **An installed component is the project's to edit**, in its own file. Never \`--overwrite\` one
   the project changed without running \`ui diff\` first.

## Checks

After every change, in this order. All must pass:

${block([exec("kirana-style check"), ...CHECKS[tooling].map(run)])}

Run \`format\` after \`init\` and after each \`ui add\`: the installer writes files in its own
layout, and a file that differs only in formatting still counts as unchanged to \`ui add\`,
\`ui update\` and \`ui preset\`. If a step fails, stop and show its output; do not change a version
or silence a diagnostic to get past it.

Docs written for agents: ${SITE}/llms.txt
`
}
