/**
 * `bun packages/builder/src/cli.ts [--out <dir>] [--shadcn-out <dir>] [--skip-check]`: the registry,
 * into the site's static files by default (`r/` in `siteStatic`), and shadcn/ui's export into the
 * `ui-shadcn` Worker's (`r/shadcn/` in `shadcnStatic`), exiting non-zero on any problem:
 *
 * - in Kirana's format, which `kirana-style ui` reads: `<out>/<item>.json`, one item for every
 *   framework and base with its style modules as written, and `<out>/index.json`;
 * - each docs demo's code as a project writes it, for the panel under its preview:
 *   `<out>/demos/<item>.json` (`demos.ts`), and its own parts in `<out>/demos/<item>.parts.json`;
 * - for shadcn/ui's CLI, every combination flattened, checked against the live styles with Kirana
 *   (one session, `session.ts`), each handle and each composition of handles in the markup
 *   (`compose.ts`), and validated against shadcn/ui's schema; written for React's combinations
 *   alone, which its CLI installs (the other frameworks install with `kirana-style ui`, and a
 *   Worker serves at most 20,000 static files): `<shadcn-out>/<combination>/<item>.json`,
 *   `<shadcn-out>/<combination>/registry.json` and `<shadcn-out>/index.json`, which the
 *   `ui-shadcn` Worker serves at the site's `/r/shadcn/`; its design system the files Kirana's
 *   `kirana` item installs on the combination's base without a preset;
 * - for A2UI, the components an agent may compose a screen from (`registry/a2ui/manifest.ts`):
 *   `<out>/a2ui/manifest.json` and the A2UI v1.0 catalog `<out>/a2ui/catalog.json` (`a2ui.ts`).
 */
import { shipped as asShipped } from "./comments"
import { spawnSync } from "node:child_process"
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { join, relative } from "node:path"
import { parseArgs } from "node:util"

import {
  checkWinners,
  clean,
  compileGenerated,
  exclusiveFrom,
  handlesOf,
  probesOf,
  roundTrip,
} from "./check"
import { compositionProbes, compositionsOf } from "./compose"
import type { DemoCode, DemoParts } from "./demos"
import { demoCode, demoParts, previewedItems } from "./demos"
import { evaluate, installStub, tagStates } from "./evaluate"
import { writeA2ui } from "./a2ui"
import {
  classifier,
  flattenHandle,
  flattenRecipe,
  keepsConstant,
} from "./flatten"
import { generate } from "./generate"
import { keepsHandle, perBaseRead } from "./handles"
import { unreadRelations, unresolvedImports } from "./relations"
import type { Relations } from "./relations"
import { UNEXPORTED_BASES } from "../../../registry/core/config"
import { shadcnStatic, siteStatic } from "../../vite-config/site-output.js"
import { COMBINATIONS, FRAMEWORK_BASES, ITEMS } from "./items"
import { importsFrom, withoutStates } from "./design-system"
import type { Imported } from "./design-system"
import { buildKiranaRegistry } from "./kirana-items"
import { checkDependencyFrameworks, checkKiranaItems } from "./kirana-check"
import { split } from "./markers"
import { loadNames } from "./names"
import {
  buildCombination,
  importsOf,
  sourcesOf,
  versionsFrom,
} from "./registry"
import { Session } from "./session"
import type { StyleHandle } from "./kirana-stub"

const ROOT = join(import.meta.dir, "..", "..", "..")
const REGISTRY = join(ROOT, "registry")

const { values } = parseArgs({
  options: {
    out: {
      type: "string",
      default: join(siteStatic, "r"),
    },
    "shadcn-out": {
      type: "string",
      default: join(shadcnStatic, "r", "shadcn"),
    },
    "skip-check": { type: "boolean", default: false },
  },
})

/**
 * The style modules each combination installs: those its items' files name, and the style modules
 * they import in turn. A module no item installs on a combination (Tabs on Angular, so far) is not
 * checked there.
 */
const shipped = new Map(
  COMBINATIONS.map((combination) => {
    const modules = new Set<string>()
    const add = (module: string) => {
      if (modules.has(module)) return
      modules.add(module)
      const code = readFileSync(join(REGISTRY, "styles", module), "utf8")
      for (const specifier of importsOf(code)) {
        const sibling = /^\.\/(.+\.styles)$/.exec(specifier)?.[1]
        if (sibling) add(`${sibling}.ts`)
      }
    }
    for (const item of ITEMS)
      for (const file of sourcesOf(REGISTRY, item, combination) ?? []) {
        const module = /^styles\/(.+\.styles\.ts)$/.exec(file)?.[1]
        if (module) add(module)
      }
    return [combination.id, modules] as const
  })
)

const started = performance.now()
// In this order: the stand-in first, then Kirana's session, whose configuration loads the registry's
// states before `tagStates` marks them (the session has already read them as plain keys).
installStub()
const session = values["skip-check"] ? undefined : await Session.open(REGISTRY)
await tagStates(join(REGISTRY, "core", "states.ts"))
const names = await loadNames(REGISTRY)

const modules = new Map<string, Record<string, unknown>>()
for (const file of readdirSync(join(REGISTRY, "styles")).sort()) {
  if (file.endsWith(".styles.ts")) {
    modules.set(file, await evaluate(join(REGISTRY, "styles", file)))
  }
}

const problems: string[] = []
let roundTrips = 0
let winnerChecks = 0
let compositionCount = 0
if (session) {
  const plainText = (text: string) =>
    split(text)
      .map((part) =>
        typeof part === "string" ? part : part.kind === "state" ? part.key : ""
      )
      .join("")
  const { registryConfig } = await evaluate(join(REGISTRY, "core", "kirana.ts"))
  const { conditions } = registryConfig as {
    conditions: { exclusive: string[][]; exclusiveAcross?: string[][] }
  }
  const plainGroups = (groups: string[][]) =>
    groups.map((group) => group.map(plainText))
  const exclusive = exclusiveFrom(
    plainGroups(conditions.exclusive),
    plainGroups(conditions.exclusiveAcross ?? [])
  )
  const context = { registry: REGISTRY, names, session }
  try {
    const trip = roundTrip(context, modules)
    problems.push(...trip.problems)
    roundTrips = trip.compared
    const handles = new Map<string, StyleHandle>()
    const probes = new Map<string, ReturnType<typeof probesOf>>()
    for (const [module, exports] of modules) {
      probes.set(module, probesOf(exports))
      for (const [path, h] of handlesOf(exports)) handles.set(path, h)
    }
    const compositions = compositionsOf(join(REGISTRY, "bases"), (path) =>
      handles.has(path)
    )
    compositionCount = compositions.size
    const check = (
      module: string,
      moduleProbes: ReturnType<typeof probesOf>,
      combinations: typeof COMBINATIONS
    ) => {
      if (!combinations.length || !moduleProbes.size) return
      const result = checkWinners(
        context,
        module,
        moduleProbes,
        combinations,
        (combination) => classifier(combination),
        exclusive
      )
      problems.push(...result.problems)
      winnerChecks += result.compared
    }
    // A module on the combinations that install it; a composition on the bases whose markup
    // writes it.
    for (const [module, moduleProbes] of probes)
      check(
        module,
        moduleProbes,
        COMBINATIONS.filter((combination) =>
          shipped.get(combination.id)!.has(module)
        )
      )
    for (const { bases } of FRAMEWORK_BASES) {
      const here = new Map(
        [...compositions].filter(([, { sites }]) =>
          [...sites].some((site) => site.startsWith(`${bases}/`))
        )
      )
      check(
        "compose.ts",
        compositionProbes(here, handles),
        COMBINATIONS.filter((combination) => combination.bases === bases)
      )
    }
    problems.push(...compileGenerated(context))
  } finally {
    clean(REGISTRY)
  }
}

// Every combination's flattened style modules, formatted as the repository formats its own code.
const flattened = new Map<string, string>()
const dist = join(REGISTRY, ".flat", "install")
const written: string[] = []
const relations: Relations = {
  registry: REGISTRY,
  combinations: COMBINATIONS,
  items: ITEMS,
  modules,
  names,
  shipped: (framework, base) =>
    new Set(
      COMBINATIONS.filter(
        (combination) =>
          combination.framework === framework && combination.base === base
      ).flatMap((combination) => [...shipped.get(combination.id)!])
    ),
}
const unread = new Map<string, ReturnType<typeof unreadRelations>>()
try {
  for (const combination of COMBINATIONS) {
    const classify = classifier(combination)
    // One answer per framework, base and style, as the builds are keyed.
    const key = combination.id
    if (!unread.has(key))
      unread.set(
        key,
        unreadRelations(
          relations,
          combination.style,
          combination.framework,
          combination.base
        )
      )
    for (const [module, exports] of modules) {
      const read = perBaseRead(
        REGISTRY,
        combination.framework,
        combination.base,
        COMBINATIONS,
        ITEMS,
        handlesOf(exports).keys()
      )
      const code = generate(exports, names, {
        flatten: (handle) => flattenHandle(handle, classify),
        flattenRecipe: (handle) => flattenRecipe(handle, classify),
        keep: (value) => keepsConstant(value, classify),
        keepKey: (name) => classify(name) !== "drop",
        keepHandle: (path) => keepsHandle(path, read),
        unread: unread.get(key),
        imports: (core) => `@/registry/${combination.id}/lib/kirana/${core}`,
        module,
        // Installed beside each other in `ui/`.
        relationsFrom: (owner) => ({
          specifier: `./${owner.replace(/\.ts$/, "")}`,
          own: false,
        }),
        // No header: a project's file opens on its code (`comments.ts`).
        header: "",
      }).code
      mkdirSync(join(dist, combination.id), { recursive: true })
      writeFileSync(join(dist, combination.id, module), code)
      written.push(join(dist, combination.id, module))
    }
  }
  // Named one by one: a folder the repository ignores is skipped.
  const formatted = spawnSync(
    join(ROOT, "node_modules", ".bin", "vp"),
    ["fmt", ...written.map((file) => relative(ROOT, file))],
    {
      cwd: ROOT,
      encoding: "utf8",
    }
  )
  if (formatted.status !== 0)
    throw new Error(
      `vp fmt failed (${formatted.status}):\n${formatted.stdout}${formatted.stderr}${formatted.error ?? ""}`
    )
  for (const combination of COMBINATIONS) {
    for (const module of modules.keys()) {
      flattened.set(
        `${combination.id}/${module}`,
        readFileSync(join(dist, combination.id, module), "utf8")
      )
    }
  }
  for (const combination of COMBINATIONS)
    problems.push(
      ...unresolvedImports(
        combination.id,
        shipped.get(combination.id)!,
        (module) => flattened.get(`${combination.id}/${module}`)!
      )
    )
} finally {
  clean(REGISTRY)
}

const versions = versionsFrom(ROOT)

// Kirana's format: one item for every framework and base, at the registry's root.
const workspace = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"))
const kirana = workspace.workspaces.catalog["@kirana-style/compiler"] as string
const registryVersion = JSON.parse(
  readFileSync(join(REGISTRY, "package.json"), "utf8")
).version as string
const own = buildKiranaRegistry(
  REGISTRY,
  versions,
  registryVersion,
  kirana,
  (combination, module) => flattened.get(`${combination.id}/${module}`)
)
problems.push(...own.problems)
mkdirSync(values.out!, { recursive: true })
for (const item of own.items)
  writeFileSync(
    join(values.out!, `${item.name}.json`),
    `${JSON.stringify(item, null, 2)}\n`
  )
writeFileSync(
  join(values.out!, "index.json"),
  `${JSON.stringify(own.index, null, 2)}\n`
)
problems.push(
  ...checkKiranaItems([
    ["index", own.index],
    ...own.items.map((item) => [item.name, item] as const),
  ])
)
problems.push(
  ...checkDependencyFrameworks(
    own.items,
    FRAMEWORK_BASES.map(({ framework, base }) => [framework, base] as const)
  )
)

// shadcn/ui's export, written whole each run, so a combination or an item taken out leaves no
// file behind; the site's static files hold none of it, since the `ui-shadcn` Worker serves it.
const shadcnOut = values["shadcn-out"]!
rmSync(shadcnOut, { recursive: true, force: true })
rmSync(join(values.out!, "shadcn"), { recursive: true, force: true })
let itemCount = 0
const index: { combinations: object[] } = { combinations: [] }
for (const combination of COMBINATIONS) {
  // As it ships: without the comments written for whoever maintains the registry. The design
  // system's files as Kirana's `kirana` item installs them on the combination's base, without a
  // preset (shadcn/ui's CLI has none): `kirana.ts` for the base, `config.ts` with what the installed
  // files read, every colour written into its entries, no `states.ts` and no palette module; markup
  // reading a state through `when()` with the base's keys.
  const contentOf = (source: string) => {
    const designed = own.designSystem.contentOf(source, combination.base)
    if (designed !== null) return designed
    const module = /^styles\/(.+\.styles\.ts)$/.exec(source)?.[1]
    const content = asShipped(
      source,
      module
        ? flattened.get(`${combination.id}/${module}`)!
        : readFileSync(join(REGISTRY, source), "utf8"),
      problems
    )
    return /^(core|styles)\//.test(source)
      ? content
      : withoutStates(source, content, combination.base, problems)
  }
  const built = buildCombination(REGISTRY, combination, contentOf, versions)
  problems.push(...built.problems)
  // `config.ts` is written for Kirana's items: it must hold what the combination's files read.
  const reads: Imported = { values: new Set(), types: new Set() }
  for (const item of built.items)
    for (const file of item.files)
      importsFrom(
        file.content,
        (specifier) =>
          specifier === `@/registry/${combination.id}/lib/kirana/config` ||
          (file.target.startsWith("@lib/kirana/") && specifier === "./config"),
        reads
      )
  for (const kind of ["values", "types"] as const)
    for (const name of reads[kind])
      if (!own.designSystem.imported[kind].has(name))
        problems.push(
          `${combination.id}: an installed file imports ${name} from config.ts, which the design system's config.ts leaves out`
        )
  itemCount += built.items.length
  // Built and checked for every combination; written for React's, which shadcn/ui's CLI installs,
  // but for the bases it leaves out (`UNEXPORTED_BASES`).
  if (combination.framework !== "react") continue
  if (UNEXPORTED_BASES.includes(combination.bases)) continue
  const folder = join(shadcnOut, combination.id)
  mkdirSync(folder, { recursive: true })
  for (const item of built.items) {
    writeFileSync(
      join(folder, `${item.name}.json`),
      `${JSON.stringify(item, null, 2)}\n`
    )
  }
  writeFileSync(
    join(folder, "registry.json"),
    `${JSON.stringify(built.index, null, 2)}\n`
  )
  index.combinations.push({
    id: combination.id,
    framework: combination.framework,
    base: combination.base,
    style: combination.style,
    items: built.items.map((item) => item.name),
  })
}
writeFileSync(
  join(shadcnOut, "index.json"),
  `${JSON.stringify(index, null, 2)}\n`
)

// Each docs demo's code, for every framework and base that has it.
const markdownIn = (folder: string): string[] =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name)
    if (statSync(path).isDirectory()) return markdownIn(path)
    return name.endsWith(".md") ? [readFileSync(path, "utf8")] : []
  })
const demos = previewedItems(markdownIn(join(ROOT, "apps", "site", "content")))
mkdirSync(join(values.out!, "demos"), { recursive: true })
let demoCount = 0
for (const item of demos) {
  const code: DemoCode = {}
  const parts: DemoParts = {}
  for (const { framework, base } of FRAMEWORK_BASES) {
    const combination = COMBINATIONS.find(
      (each) => each.framework === framework && each.base === base
    )
    if (!combination) continue
    try {
      const source = demoCode(REGISTRY, combination, item)
      if (source !== undefined) code[`${framework}/${base}`] = source
      const files = demoParts(REGISTRY, combination, item)
      if (Object.keys(files).length) parts[`${framework}/${base}`] = files
    } catch (error) {
      problems.push(`demo ${item} (${framework}/${base}): ${String(error)}`)
    }
  }
  // A combination whose code is an earlier one's, byte for byte (Vue's two bases share their demos'
  // files), names it instead of repeating it (`same`, read by docs-ui's `withShared`).
  for (const record of [code, parts] as Record<string, unknown>[]) {
    const seen = new Map<string, string>()
    for (const [id, entry] of Object.entries(record)) {
      const text = JSON.stringify(entry)
      const earlier = seen.get(text)
      if (earlier) record[id] = { same: earlier }
      else seen.set(text, id)
    }
  }
  if (Object.keys(parts).length)
    writeFileSync(
      join(values.out!, "demos", `${item}.parts.json`),
      `${JSON.stringify(parts)}\n`
    )
  // A block previewed in the docs shows its own code on its page.
  if (Object.keys(code).length === 0) continue
  writeFileSync(
    join(values.out!, "demos", `${item}.json`),
    `${JSON.stringify(code)}\n`
  )
  demoCount += 1
}

// The A2UI manifest and catalog, from data alone (its tests hold it to the markup and styles).
const a2uiComponents = writeA2ui(values.out!).components

const seconds = ((performance.now() - started) / 1000).toFixed(1)
if (problems.length) {
  console.error(problems.join("\n"))
  console.error(
    `\nregistry: ${problems.length} problem(s), ${itemCount} item(s), ${seconds}s`
  )
  process.exit(1)
}
console.log(
  `registry: ${own.items.length} Kirana items, checked with @kirana-style/registry; ${demoCount} demos' code; an A2UI catalog of ${a2uiComponents} components; for shadcn/ui, ${COMBINATIONS.length} combinations and ${itemCount} items checked, React's ${COMBINATIONS.filter((combination) => combination.framework === "react" && !UNEXPORTED_BASES.includes(combination.bases)).length} written; Kirana agreed on ${roundTrips} round trips and ${winnerChecks} flattened properties, ${compositionCount} compositions included (${session?.queries.count ?? 0} traces, one session); ${seconds}s`
)
