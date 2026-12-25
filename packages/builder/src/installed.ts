/**
 * `bun packages/builder/src/installed.ts [--item <name>]… [--on <framework>[/<base>]]… [--every]`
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
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"

import { checkInstalled, installedLine } from "@kirana-style/registry"
import type { Index, Item } from "@kirana-style/registry"

import { STYLES } from "../../../registry/core/config"
import { siteStatic } from "../../vite-config/site-output.js"

const ROOT = join(import.meta.dirname, "..", "..", "..")

const { values } = parseArgs({
  options: {
    out: {
      type: "string",
      default: join(siteStatic, "r"),
    },
    item: { type: "string", multiple: true },
    on: { type: "string", multiple: true },
    every: { type: "boolean", default: false },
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

const index = read("index") as Index
const items = index.items.map(({ name }) => read(name) as Item)
const started = performance.now()
const report = await checkInstalled(
  values.every ? items : items.map((item) => inOneStyle(item, STYLES[0])),
  {
    root: join(ROOT, "registry"),
    namespace: "@kirana",
    // Kirana types these options set or left out, never `undefined`, though its check reads an
    // `undefined` one as left out: each is passed only when it is set.
    ...(index.requires === undefined ? {} : { requires: index.requires }),
    ...(values.item === undefined ? {} : { items: values.item }),
    ...(values.on === undefined ? {} : { combinations: values.on }),
  }
)
for (const problem of report.problems) console.error(installedLine(problem))
for (const skipped of report.skipped) console.error(`skipped: ${skipped}`)
const seconds = ((performance.now() - started) / 1000).toFixed(1)
console.log(
  `installed: ${report.installs} installs planned, ${report.projects} projects compiled, ${report.problems.length} problem(s), ${report.skipped.length} skipped; ${seconds}s`
)
if (report.problems.length || report.skipped.length) process.exit(1)
