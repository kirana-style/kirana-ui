/**
 * The docs frame's installer: `kirana-style ui` run in the site, for the frame and the Markdown
 * parts of the Kirana Docs registry (`src/components/docs`).
 *
 *   bun scripts/frame.ts add @kirana-docs/toc
 *   bun scripts/frame.ts outdated
 *   bun scripts/frame.ts update
 *
 * An item is drawn with Kirana UI's components and design system, which `ui` would install beside
 * it. Here they are this repository's own source, so `@kirana` is answered by stand-ins, written
 * on each run (`ui.registries` in `kirana.config.ts`): each installs one file that re-exports the
 * registry's module, in `src/components/ui` and `src/lib/kirana`. An item that needs a component
 * not listed below stops the install; add its name.
 */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

/** The components the docs are drawn with, on React's Base UI as the rest of the site is. */
const COMPONENTS = [
  "alert",
  "button",
  "collapsible",
  "dialog",
  "dropdown-menu",
  "kbd",
  "select",
  "separator",
  "sheet",
  "table",
  "tabs",
  "tooltip",
]

/** Modules of `registry/styles` that are items of their own. */
const STYLES = ["visually-hidden"]

/** The design system's modules a frame file reads, of `registry/core`. */
const DESIGN = ["axes", "scales", "tokens"]

const SITE = join(import.meta.dirname, "..")
/** Where `ui.registries` in `kirana.config.ts` reads `@kirana` from. */
const STAND_INS = join(SITE, "node_modules", ".frame")

/** A file that re-exports a module of the registry's source. */
function reexport(path: string, type: "ui" | "lib", module: string) {
  const content = `export * from "@workspace/registry/${module}"\n`
  const hash = `sha256-${createHash("sha256").update(content).digest("base64")}`
  return { path, type, content, hash }
}

function standIn(
  name: string,
  type: "component" | "design-system",
  files: ReturnType<typeof reexport>[]
) {
  const item = { name, type, title: name, version: "0.0.0", files }
  writeFileSync(join(STAND_INS, `${name}.json`), JSON.stringify(item))
}

rmSync(STAND_INS, { recursive: true, force: true })
mkdirSync(STAND_INS, { recursive: true })
for (const name of COMPONENTS)
  standIn(name, "component", [
    reexport(`${name}.tsx`, "ui", `bases/react-base/ui/${name}`),
  ])
for (const name of STYLES)
  standIn(`${name}-styles`, "component", [
    reexport(`${name}.styles.ts`, "ui", `styles/${name}.styles`),
  ])
standIn(
  "kirana",
  "design-system",
  DESIGN.map((name) => reexport(`kirana/${name}.ts`, "lib", `core/${name}`))
)

const { status } = spawnSync("kirana-style", ["ui", ...process.argv.slice(2)], {
  cwd: SITE,
  stdio: "inherit",
})
process.exit(status ?? 1)
