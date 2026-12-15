/**
 * The versions a project skeleton has in common with this repository, read from where this
 * repository holds each one: a pull request that moves one here moves every new project with it.
 *
 * - Kirana, Vite+, the `vite` it stands for and Biome: `package.json`.
 * - Oxlint and Oxfmt: the releases the installed Vite+ carries, which its `vp check` runs.
 * - Node.js: `.node-version`.
 * - The CI workflow's actions: this repository's own workflows, each pinned to a release's commit.
 */
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

import type { Versions } from "../packages/create/src/versions"

const ROOT = join(import.meta.dirname, "..")
const read = (path: string) => readFileSync(join(ROOT, path), "utf8")

/** Vite+'s own copy of a tool it carries: its version, and the file that runs it. */
export function carried(name: "oxfmt" | "oxlint") {
  const vitePlus = createRequire(join(ROOT, "package.json")).resolve(
    "vite-plus/package.json"
  )
  const path = createRequire(vitePlus).resolve(`${name}/package.json`)
  const { version, bin } = JSON.parse(readFileSync(path, "utf8")) as {
    version: string
    bin: string | Record<string, string>
  }
  const file = typeof bin === "string" ? bin : bin[name]!
  return { version, bin: join(dirname(path), file) }
}

/** `owner/repo@<commit> # <release>`, as a workflow here names it. */
function action(workflow: string, name: string) {
  const found = new RegExp(`uses: (${name}@[0-9a-f]{40} # v\\S+)`).exec(
    read(workflow)
  )
  if (!found) throw new Error(`${workflow} names no ${name} pinned to a commit`)
  return found[1]!
}

export function ownVersions(): Versions {
  const { devDependencies, workspaces } = JSON.parse(read("package.json")) as {
    devDependencies: Record<string, string>
    workspaces: { catalog: Record<string, string> }
  }
  const { catalog } = workspaces
  return {
    kirana: catalog["@kirana-style/core"]!,
    vitePlus: catalog["vite-plus"]!,
    vite: catalog.vite!,
    biome: devDependencies["@biomejs/biome"]!,
    oxlint: carried("oxlint").version,
    oxfmt: carried("oxfmt").version,
    node: read(".node-version").trim(),
    checkout: action(".github/workflows/ci.yml", "actions/checkout"),
    setupVp: action(
      ".github/actions/setup/action.yml",
      "voidzero-dev/setup-vp"
    ),
  }
}
