/**
 * Which of a style module's handles a project on a base installs. A handle named for one headless
 * library's markup (`combobox.contentArk`, `accordion.contentBase`, `resizable.groupKirana`) styles
 * the elements that library renders, and several bases may read it (Reka UI's and Bits UI's parts
 * read `trace.contentArk`, since their collapsible renders as Ark UI's does). So the name says
 * which markup the handle is for, and the files installed on a base say whether it reads it: a
 * per-base handle none of them reads is left out of the flattened module. Every other handle is
 * kept, read or not, so a project's API is the same on every base.
 *
 * A registry item's flattened builds are keyed by framework and base, so the files are those one
 * framework installs on the base.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"

import type { Combination, Framework, Item } from "./items"
import { sourcesOf } from "./registry"

/** A handle's last name ends in a base's name (`contentArk`, `groupUisdk`, `contentInnerBase`). */
const PER_BASE = /(Ark|Reka|Bits|Aria|Uisdk|Kirana|Ng|Base)$/

export const isPerBase = (path: string) => PER_BASE.test(path.split(".").pop()!)

/** A file's text without its comments, which may name a handle they do not read. */
const texts = new Map<string, string>()
const textOf = (registry: string, file: string) => {
  const path = join(registry, file)
  if (!texts.has(path))
    texts.set(
      path,
      readFileSync(path, "utf8")
        // After a space or a line's start alone: `accept="image/*"` opens none.
        .replace(/(^|\s)\/\*[\s\S]*?\*\//gm, "$1")
        .replace(/^\s*\/\/.*$/gm, "")
    )
  return texts.get(path)!
}

/**
 * The text of every file the items install on a framework's base, but the style modules and the
 * design system's (`core/`), which read no handle.
 */
const installed = new Map<string, string[]>()
export function sourcesFor(
  registry: string,
  framework: Framework,
  base: string,
  combinations: readonly Combination[],
  items: readonly Item[]
) {
  const key = `${registry}\0${framework}\0${base}`
  if (!installed.has(key)) {
    const files = new Set<string>()
    const seen = new Set<string>()
    for (const combination of combinations) {
      if (
        combination.base !== base ||
        combination.framework !== framework ||
        seen.has(combination.bases)
      )
        continue
      seen.add(combination.bases)
      for (const item of items)
        for (const file of sourcesOf(registry, item, combination) ?? [])
          if (!/^(styles|core)\//.test(file)) files.add(file)
    }
    installed.set(
      key,
      [...files].map((file) => textOf(registry, file))
    )
  }
  return installed.get(key)!
}

/**
 * The per-base handles (`combobox.contentArk`) that the files a framework installs on `base` read: a file reads
 * one when it names the handle's export (`combobox`) and its last name (`contentArk`), however it
 * reaches it (`combobox.contentArk`, a destructured or aliased object).
 */
export function perBaseRead(
  registry: string,
  framework: Framework,
  base: string,
  combinations: readonly Combination[],
  items: readonly Item[],
  paths: Iterable<string>
): Set<string> {
  const sources = sourcesFor(registry, framework, base, combinations, items)
  const word = (name: string) => new RegExp(`\\b${name}\\b`)
  const read = new Set<string>()
  for (const path of paths) {
    if (!isPerBase(path)) continue
    const names = path.split(".")
    const [owner, last] = [word(names[0]!), word(names.at(-1)!)]
    if (sources.some((text) => owner.test(text) && last.test(text)))
      read.add(path)
  }
  return read
}

/** Whether a handle is written into a base's module: not a per-base one its files leave unread. */
export const keepsHandle = (path: string, read: ReadonlySet<string>) =>
  !isPerBase(path) || read.has(path)
