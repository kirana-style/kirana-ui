/**
 * `bun packages/builder/src/installed.ts [--item <name>]… [--on <framework>[/<base>]]… [--every]
 * [--oldest]`
 * (`vp run registry:installed`): the registry the builder wrote, each item checked as
 * `kirana-style ui add` installs it, on every framework and base it lists. A flattened build keeps
 * only its base's entry of an object that holds one per base, so markup copied from another base
 * that reads that base's entry compiles here from the modules as written and stops the install;
 * `checkInstalled` (`@kirana-style/registry`) plans the files `ui add` would write and compiles
 * them, offline. Exits non-zero on any error or warning, since a reader who adds the item sees
 * either.
 *
 * An item's styles are flattened for eight styles, whose builds hold the same keys and differ in
 * values (which `vp run registry` checks), so each item is checked in one style, beside its files
 * as written: 2 minutes for the whole registry, where `--every` style takes 10.
 *
 * `--oldest` (`vp run registry:oldest`) checks them with the oldest Kirana release their `kirana`
 * names (`kirana-range.ts`) instead of this repository's: that release's own check and compiler,
 * installed from npm into a folder beside the projects and removed afterwards.
 */
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { parseArgs } from "node:util"

import * as installer from "@kirana-style/registry"
import type { Index, Item } from "@kirana-style/registry"

import { STYLES } from "../../../registry/core/config"
import { siteStatic } from "../../vite-config/site-output.js"
import { OLDEST_KIRANA } from "./kirana-range"

const ROOT = join(import.meta.dirname, "..", "..", "..")
const REGISTRY = join(ROOT, "registry")

const { values } = parseArgs({
  options: {
    out: {
      type: "string",
      default: join(siteStatic, "r"),
    },
    item: { type: "string", multiple: true },
    on: { type: "string", multiple: true },
    every: { type: "boolean", default: false },
    oldest: { type: "boolean", default: false },
  },
})

const read = (name: string): unknown =>
  JSON.parse(readFileSync(join(values.out!, `${name}.json`), "utf8"))

/** The item with its style modules' builds for one style alone. */
function inOneStyle(item: Item, style: string): Item {
  const build = item.flattened?.builds?.[style]
  return build
    ? { ...item, flattened: { ...item.flattened, builds: { [style]: build } } }
    : item
}

/**
 * A folder with one Kirana release installed. It is under `registry/`, so a project compiled in it
 * finds that release first and every other package where the registry's own files do.
 */
function folderOf(release: string): string {
  const folder = mkdtempSync(join(REGISTRY, ".kirana-installed-oldest-"))
  const packages = ["compiler", "core", "preset-scales", "registry", "states"]
  writeFileSync(
    join(folder, "package.json"),
    JSON.stringify({
      private: true,
      dependencies: Object.fromEntries(
        packages.map((name) => [`@kirana-style/${name}`, release])
      ),
    })
  )
  execFileSync(process.execPath, ["install", "--ignore-scripts"], {
    cwd: folder,
    stdio: ["ignore", "ignore", "inherit"],
  })
  return folder
}

const index = read("index") as Index
const items = index.items.map(({ name }) => read(name) as Item)
const started = performance.now()
const oldest = values.oldest ? folderOf(OLDEST_KIRANA) : undefined
let failed = false
try {
  const { checkInstalled, installedLine }: typeof installer = oldest
    ? await import(
        pathToFileURL(Bun.resolveSync("@kirana-style/registry", oldest)).href
      )
    : installer
  const report = await checkInstalled(
    values.every ? items : items.map((item) => inOneStyle(item, STYLES[0])),
    {
      root: oldest ?? REGISTRY,
      namespace: "@kirana",
      requires: index.requires,
      items: values.item,
      combinations: values.on,
    }
  )
  for (const problem of report.problems) console.error(installedLine(problem))
  for (const skipped of report.skipped) console.error(`skipped: ${skipped}`)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  console.log(
    `installed${oldest ? ` on Kirana ${OLDEST_KIRANA}` : ""}: ${report.installs} installs planned, ${report.projects} projects compiled, ${report.problems.length} problem(s), ${report.skipped.length} skipped; ${seconds}s`
  )
  failed = report.problems.length > 0 || report.skipped.length > 0
} finally {
  if (oldest) rmSync(oldest, { recursive: true, force: true })
}
if (failed) process.exit(1)
