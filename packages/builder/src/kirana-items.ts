/**
 * The registry in Kirana's own format, which `kirana-style ui` reads: one item per component for
 * every framework and base (`/r/<item>.json`) and the index of them all (`/r/index.json`).
 *
 * An item's style modules travel as written, one source for every framework, since installation
 * flattens them for the project's design. Its markup travels per framework and base, and the files
 * every base shares once. A file names another installed file by its type and path, as the item
 * lists it: `@/registry/<type>/<path>` (`@/registry/lib/kirana/axes`, `@/registry/component/login-form`),
 * which installation rewrites to the project's alias for the type; two files installed in one folder
 * keep a relative import.
 */
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { hashOf } from "@kirana-style/registry"

import { shipped } from "./comments"

import { AXIS_ATTRIBUTES } from "../../../registry/core/attributes"
import {
  AXES,
  BASE_RUNTIMES,
  FONTS,
  FONT_INFO,
  FRAMEWORK_BASES,
  defaultBases,
} from "../../../registry/core/config"
import { LAYOUTS } from "../../../registry/core/preset"
import {
  configModule,
  importsFrom,
  kiranaModule,
  withoutStates,
} from "./design-system"
import type { Imported } from "./design-system"
import type { Base } from "./flatten"
import type { Combination, Framework, Item } from "./items"
import { COMBINATIONS, ITEMS, PROJECT_FILES, installedPath } from "./items"
import { COLOR_AXES, axisModule, readPaletteModule } from "./palette-modules"
import type { BuiltFile, Versions } from "./registry"
import { dependenciesOf, ownersOf, rewriteImports, sourcesOf } from "./registry"

export const KIRANA_ITEM = "https://kirana.style/schema/registry-item.json"
export const KIRANA_INDEX = "https://kirana.style/schema/registry-index.json"

/**
 * How a project installs a file: under its alias for `type`, at `path`; `owner: "project"` for one
 * the project owns once written (`PROJECT_FILES`).
 */
export type KiranaFile = {
  path: string
  type: "ui" | "lib" | "component"
  content: string
  hash: string
  owner?: "project"
}

type Packages = Record<string, string>
type Bases = Record<
  string,
  {
    files: KiranaFile[]
    dependencies?: Packages
    registryDependencies?: string[]
  }
>

/** A design system's axes and preset layouts, as `kirana-style ui preset` reads them (D-110). */
export type KiranaDesign = {
  axes: Record<
    string,
    { attribute: string; values: string[]; items?: Record<string, string> }
  >
  flatten: string
  presets: Record<string, { axis: string; values: string[]; bits: number }[]>
}

/** The axes whose values are families: each value installs its font item (`inherit` none). */
const FONT_AXES = new Set(["font", "fontHeading"])
const FONT_ITEMS = Object.fromEntries(
  FONTS.map((name) => [name, `font-${name}`])
)

/**
 * The design system's description: every axis written to `<html>` with its values (the first the
 * default) and, on the font axes, the item each family installs; `style` the axis the builder
 * flattens for, and the preset layouts the site's codes use.
 * shadcn/ui's `a` codes also carried a theme's charts, which the installer does not decode.
 */
export function designOf(): KiranaDesign {
  return {
    axes: Object.fromEntries(
      Object.entries(AXIS_ATTRIBUTES).map(([axis, attribute]) => [
        axis,
        {
          attribute,
          values: [...AXES[axis as keyof typeof AXES]],
          ...(FONT_AXES.has(axis) ? { items: FONT_ITEMS } : {}),
        },
      ])
    ),
    flatten: "style",
    presets: Object.fromEntries(
      Object.entries(LAYOUTS).map(([letter, fields]) => [
        letter,
        fields.map((field) => ({
          axis: field.key,
          values: [...field.values],
          bits: field.bits,
        })),
      ])
    ),
  }
}

/**
 * The colour axes' entries modules as a project installs them, with the colours they read written
 * in (no palette module): `all` with every value, for `ui init --all-designs` (a project with a
 * theme switcher of its own); and the builds for the design system, for each value of the
 * base colour, the theme and the chart colour that value's alone, which `ui init --preset` and
 * `ui preset` install in place of every value's.
 */
function colourModules(registry: string, shared: BuiltFile[]) {
  const source = (name: string) => {
    const file = shared.find((entry) => entry.source === `core/${name}`)
    if (!file) throw new Error(`the design system has no core/${name}`)
    return file
  }
  const all = new Map<string, BuiltFile>()
  const builds: Record<string, Record<string, KiranaFile[]>> = {}
  for (const spec of COLOR_AXES) {
    const entries = source(spec.file)
    // From the palette's source, whose header names the commit it was taken at: the file as it
    // ships has no header.
    const { palette, commit } = readPaletteModule(
      readFileSync(join(registry, "core", spec.paletteFile), "utf8"),
      spec
    )
    const written = (value?: string) => ({
      ...entries,
      content: shipped(
        entries.source,
        axisModule(spec, palette, commit, value, true)
      ),
    })
    all.set(entries.source, written())
    builds[spec.axis] = Object.fromEntries(
      AXES[spec.axis].map((value) => [value, [kiranaFile(written(value))]])
    )
  }
  return { all, builds }
}

/** The registry's modules a project never installs: the palettes are written into the entries. */
const NOT_INSTALLED = new Set(
  COLOR_AXES.map((spec) => `core/${spec.paletteFile}`)
)

/**
 * What only a project with every design installs (`ui init --all-designs`), whose style modules
 * travel as written: the states with every base's keys, and the configuration naming every
 * vocabulary. Any other project gets `kirana.ts` for its base (`kiranaModule`) and no `states.ts`.
 */
const ALL_DESIGNS_ONLY = new Set(["core/kirana.ts", "core/states.ts"])

/**
 * The design system's item from its shared files: `config.ts` as the installed files read it, the
 * colours written into their entries, and the per-base `kirana.ts` as the build for every style
 * and base, which installation takes in place of `styles` (the whole `kirana.ts` and `states.ts`)
 * unless the project keeps every design. Kirana's format has no other way to install a file only
 * with every design: a build cannot be empty.
 */
function designSystemFiles(
  registry: string,
  shared: BuiltFile[],
  imported: Imported,
  codeOf: (base: Base) => string,
  problems: string[]
) {
  const colours = colourModules(registry, shared)
  const config = configModule(imported, problems)
  const files = shared
    .filter(
      (file) =>
        !NOT_INSTALLED.has(file.source) && !ALL_DESIGNS_ONLY.has(file.source)
    )
    .map((file) =>
      file.source === "core/config.ts"
        ? { ...file, content: config }
        : (colours.all.get(file.source) ?? file)
    )
  // The project's own theme is written once and then left to the project.
  const placed = (file: BuiltFile): KiranaFile =>
    file.source in PROJECT_FILES
      ? { ...kiranaFile(file), owner: "project" }
      : kiranaFile(file)
  const styles = shared.filter((file) => ALL_DESIGNS_ONLY.has(file.source))
  const whole = styles.find((file) => file.source === "core/kirana.ts")
  if (!whole) throw new Error("the design system has no core/kirana.ts")
  const perBase = new Map(
    BASES.map((combination) => [
      combination.base,
      [
        kiranaFile({
          ...whole,
          content: kiranaModule(combination.base, codeOf(combination.base)),
        }),
      ],
    ])
  )
  const builds = Object.fromEntries(
    AXES.style.map((style) => [style, Object.fromEntries(perBase)])
  )
  const installed: InstalledDesignSystem = {
    contentOf: (source, base) => {
      if (NOT_INSTALLED.has(source) || source === "core/states.ts")
        return undefined
      if (source === "core/kirana.ts") return perBase.get(base)?.[0]?.content
      if (source === "core/config.ts") return config
      return colours.all.get(source)?.content ?? null
    },
    imported,
  }
  return {
    item: {
      files: files.map(placed),
      styles: styles.map(kiranaFile),
      flattened: { axis: "style", builds, axes: colours.builds },
    },
    installed,
  }
}

/**
 * The design system's files as a project on one base installs them without a preset, for an
 * installer that cannot choose per project (the shadcn/ui export): `contentOf` gives a file's
 * content as the `kirana` item installs it, `undefined` for one it never installs (`states.ts`, a
 * palette module), `null` for one it installs as written. `imported` is what `config.ts` holds.
 */
export type InstalledDesignSystem = {
  contentOf: (source: string, base: Base) => string | null | undefined
  imported: Imported
}

export type KiranaItem = {
  $schema: string
  name: string
  type: "component" | "block" | "lib" | "design-system" | "font"
  version: string
  title: string
  description: string
  kirana: string
  registryDependencies?: string[]
  dependencies?: Packages
  axes?: string[]
  styles?: KiranaFile[]
  frameworks?: Partial<Record<Framework, Bases>>
  files?: KiranaFile[]
  design?: KiranaDesign
  flattened?: {
    axis?: string
    builds?: Record<string, Record<string, KiranaFile[]>>
    /** A design axis's builds of the files it owns, one per value. */
    axes?: Record<string, Record<string, KiranaFile[]>>
  }
  setup?: Item["setup"]
  /**
   * A font item's family stack, as the design system's font tokens name it, and the stylesheet that
   * loads its files, which is the package's own (Fontsource's).
   */
  font?: { family: string; import: string }
}

export type KiranaIndex = {
  $schema: string
  name: string
  homepage: string
  /**
   * The base `kirana-style ui` installs for a framework when the project names none: a name, or a
   * list of which it takes the first that runs on the project's runtime (`requires`).
   */
  defaultBase: Partial<Record<Framework, string | string[]>>
  /** The runtime a base needs where it is not its framework's default: `{ solid: { uisdk: "solid2" } }`. */
  requires: Partial<Record<Framework, Record<string, string>>>
  items: (Pick<
    KiranaItem,
    "name" | "type" | "title" | "description" | "version"
  > & { frameworks?: Partial<Record<Framework, string[]>> })[]
}

/**
 * The index's `defaultBase`: each framework's default bases (`defaultBases`), a name where it has
 * one and a list where its runtimes differ. Kirana Primitives, as on the site and in Get Code, and
 * on Solid the list Kirana Primitives then Ark UI, so a Solid 2 project takes Kirana Primitives and
 * a Solid 1 project, where Kirana Primitives cannot run, Ark UI.
 */
export function indexDefaultBases(): KiranaIndex["defaultBase"] {
  return Object.fromEntries(
    (Object.keys(FRAMEWORK_BASES) as Framework[]).map((framework) => {
      const bases = defaultBases(framework)
      return [framework, bases.length === 1 ? bases[0]! : bases]
    })
  )
}

/** An import of `components/` or `blocks/`, which Kirana's format names as the type `component`. */
const COMPONENT_IMPORT = /(["'])@\/registry\/(components|blocks)\//g

/** A file as Kirana's format places it: `ui/x` under `ui`, `lib/x` under `lib`, the rest under `component`. */
export function kiranaFile(file: BuiltFile): KiranaFile {
  const [, folder, rest] =
    /^(ui|lib|components)\/(.+)$/.exec(file.installed) ?? []
  const place =
    folder === "ui"
      ? { type: "ui" as const, path: rest! }
      : folder === "lib"
        ? { type: "lib" as const, path: rest! }
        : { type: "component" as const, path: rest ?? file.installed }
  const content = file.content.replace(
    COMPONENT_IMPORT,
    (_, quote: string, imported: string) =>
      `${quote}@/registry/component/${imported === "blocks" ? "blocks/" : ""}`
  )
  return { ...place, content, hash: hashOf(content) }
}

/** A value as JSON with every object's keys in one order, so the order they were written in says nothing. */
const ordered = (value: unknown) =>
  JSON.stringify(value, (_, held: unknown) =>
    typeof held === "object" && held !== null && !Array.isArray(held)
      ? Object.fromEntries(
          Object.entries(held).sort(([a], [b]) => (a < b ? -1 : 1))
        )
      : held
  )

/**
 * The version an item is published with: the registry's, and after it a short hash of everything
 * that installing the item reads (its files on every base, their flattened builds, what it depends
 * on). `kirana-style ui update` takes a change of files under a version it has already installed for
 * tampering and refuses it, so two builds that install something different never share a version.
 * Not in the hash: its words, the Kirana releases it compiles on, and Kirana's packages, which a
 * project moves by itself.
 */
export function versionOf(item: KiranaItem, registry: string): string {
  const {
    $schema: _schema,
    version: _version,
    title: _title,
    description: _description,
    kirana: _kirana,
    dependencies = {},
    ...installed
  } = item
  const packages = Object.fromEntries(
    Object.entries(dependencies).filter(
      ([name]) => !name.startsWith("@kirana-style/")
    )
  )
  const hash = createHash("sha256")
    .update(ordered({ ...installed, dependencies: packages }))
    .digest("hex")
  // A letter first: a semantic version's all-digit part may not begin with 0.
  return `${registry}-r${hash.slice(0, 8)}`
}

/** The item's kind in Kirana's format: the design system, a block, a library (style modules alone are one), or a component. */
function kindOf(item: Item): KiranaItem["type"] {
  if (item.name === "kirana") return "design-system"
  if (item.type === "registry:block") return "block"
  if (item.type === "registry:lib" || item.name.endsWith("-styles"))
    return "lib"
  return "component"
}

/** The design axes a style module reads (`axes.style.vega` reads `style`). */
export const axesOf = (code: string) =>
  [
    ...new Set([...code.matchAll(/\baxes\.(\w+)/g)].map((match) => match[1]!)),
  ].sort()

const baseKey = (combination: Combination) =>
  `${combination.framework}/${combination.base}`

/** One combination per framework and base: the markup is the same in every style. */
const BASES = [
  ...new Map(
    COMBINATIONS.map((combination) => [baseKey(combination), combination])
  ).values(),
]

/** Packages present with the same range in every list. */
function common(lists: readonly Map<string, string>[]): Packages {
  const [first, ...rest] = lists
  return Object.fromEntries(
    [...(first ?? [])].filter(([name, range]) =>
      rest.every((list) => list.get(name) === range)
    )
  )
}

/**
 * Every item in Kirana's format, and the index. `versions` gives each package's range, `version` the
 * registry's version, which each item's begins with (`versionOf`), and `kirana` the Kirana
 * releases their files compile on, as a range (`KIRANA_RANGE`).
 */
export function buildKiranaRegistry(
  registry: string,
  versions: Versions,
  version: string,
  kirana: string,
  /** A style module as the builder flattened and checked it for a combination, if it did. */
  flattenedOf: (
    combination: Combination,
    module: string
  ) => string | undefined = () => undefined
) {
  const problems: string[] = []
  const read = (combination: Combination, source: string): BuiltFile => {
    // As it ships: without the comments written for whoever maintains the registry. A file the
    // project owns keeps them, since they are written for the project, which edits it.
    const text = readFileSync(join(registry, source), "utf8")
    const content = rewriteImports(
      registry,
      source,
      source in PROJECT_FILES ? text : shipped(source, text, problems),
      combination,
      "@/registry"
    )
    return {
      source,
      installed: installedPath(source),
      // Markup reading a state through `when()` gets its base's keys: no project installs
      // `states.ts` but one with every design.
      content: /^(core|styles)\//.test(source)
        ? content
        : withoutStates(source, content, combination.base, problems),
    }
  }

  // Each item's files for each framework and base.
  const perBase = new Map<Item, Map<string, BuiltFile[]>>()
  for (const item of ITEMS) {
    const bases = new Map<string, BuiltFile[]>()
    for (const combination of BASES) {
      const sources = sourcesOf(registry, item, combination)
      if (sources)
        bases.set(
          baseKey(combination),
          sources.map((source) => read(combination, source))
        )
    }
    perBase.set(item, bases)
  }
  const owner = new Map<string, string>()
  for (const [item, bases] of perBase)
    ownersOf(
      [...bases.values()].map((files): [Item, BuiltFile[]] => [item, files]),
      owner
    )

  // What the installed files read of `config.ts`, and each base's installed code (its markup and
  // its flattened style modules), for the design system's files.
  const imported: Imported = { values: new Set(), types: new Set() }
  const baseCode = new Map<Base, string[]>()
  const codeFor = (base: Base) =>
    baseCode.get(base) ?? baseCode.set(base, []).get(base)!
  for (const bases of perBase.values())
    for (const [key, files] of bases) {
      const base = key.split("/")[1] as Base
      const combinations = COMBINATIONS.filter(
        (combination) => baseKey(combination) === key
      )
      for (const file of files) {
        if (file.source === "core/config.ts" || NOT_INSTALLED.has(file.source))
          continue
        importsFrom(
          file.content,
          (specifier) =>
            specifier === "@/registry/lib/kirana/config" ||
            (file.source.startsWith("core/") && specifier === "./config"),
          imported
        )
        const module = /^styles\/(.+\.styles\.ts)$/.exec(file.source)?.[1]
        if (module)
          for (const combination of combinations) {
            const flat = flattenedOf(combination, module)
            if (flat) codeFor(base).push(flat)
          }
        else if (!file.source.startsWith("core/"))
          codeFor(base).push(file.content)
      }
    }

  const items: KiranaItem[] = []
  let designSystem: InstalledDesignSystem | undefined
  for (const [item, bases] of perBase) {
    const all = [...bases.values()]
    // Style modules travel as written; a stylesheet beside them (the reset) is a plain file.
    const isStyle = (file: BuiltFile) =>
      file.source.startsWith("styles/") && file.source.endsWith(".ts")
    const styles = (all[0] ?? []).filter(isStyle)
    // Files every framework and base installs alike, when the item is for all of them.
    const everywhere = bases.size === BASES.length
    const shared = everywhere
      ? (all[0] ?? []).filter(
          (file) =>
            !isStyle(file) &&
            all.every((files) =>
              files.some(
                (other) =>
                  other.installed === file.installed &&
                  other.content === file.content
              )
            )
        )
      : []
    const own = new Map(
      [...bases].map(([key, files]) => [
        key,
        files.filter(
          (file) =>
            !isStyle(file) &&
            !shared.some((alike) => alike.installed === file.installed)
        ),
      ])
    )
    const withMarkup = [...own.values()].filter((files) => files.length > 0)
    if (withMarkup.length > 0 && withMarkup.length < own.size)
      problems.push(
        `${item.name}: some bases have files of their own and others none, which Kirana's format cannot say.`
      )
    const listsBases = withMarkup.length > 0

    // Dependencies per base, from everything that base installs.
    const found = [...bases].map(([key, files]) => {
      const result = dependenciesOf(
        files,
        item.name,
        owner,
        "@/registry",
        (name) => {
          const [framework, base] = key.split("/") as [Framework, string]
          return versions(name, { framework, base })
        }
      )
      problems.push(...result.problems.map((problem) => `${key}: ${problem}`))
      return { key, ...result }
    })
    // What every base needs is the item's; the rest, each base's own.
    const registryDependencies = (found[0]?.registryDependencies ?? []).filter(
      (name) =>
        found.every((entry) => entry.registryDependencies.includes(name))
    )
    if (
      !listsBases &&
      found.some(
        (entry) =>
          entry.registryDependencies.length !== registryDependencies.length
      )
    )
      problems.push(
        `${item.name}: its bases depend on different items but share every file, which Kirana's format cannot say.`
      )
    const dependencies = common(found.map((entry) => entry.dependencies))

    const frameworks: Partial<Record<Framework, Bases>> = {}
    if (listsBases)
      for (const entry of found) {
        const [framework, base] = entry.key.split("/") as [Framework, string]
        const packages = Object.fromEntries(
          [...entry.dependencies].filter(([name]) => !(name in dependencies))
        )
        const needs = entry.registryDependencies.filter(
          (name) => !registryDependencies.includes(name)
        )
        ;(frameworks[framework] ??= {})[base] = {
          files: own.get(entry.key)!.map(kiranaFile),
          ...(Object.keys(packages).length > 0
            ? { dependencies: packages }
            : {}),
          ...(needs.length > 0 ? { registryDependencies: needs } : {}),
        }
      }

    const axes = axesOf(styles.map((file) => file.content).join("\n"))
    const built =
      kindOf(item) === "design-system"
        ? designSystemFiles(
            registry,
            shared,
            imported,
            (base) => (baseCode.get(base) ?? []).join("\n"),
            problems
          )
        : undefined
    if (built) designSystem = built.installed
    const design = built?.item

    // The style modules flattened for each style and each base the item has (D-110), from the
    // modules the builder flattened and checked for the shadcn export, imports written as an
    // installed project names them. None when one of its modules is not flattened (a helper).
    const builds: Record<string, Record<string, KiranaFile[]>> = {}
    // A file's code whatever its line breaks: an import is wrapped by the length of the
    // combination's name, which is no difference.
    const codeOf = (file: KiranaFile) => file.content.replace(/[\s,]/g, "")
    for (const combination of COMBINATIONS) {
      if (listsBases && !bases.has(baseKey(combination))) continue
      const files = styles.map((file) => {
        const module = file.source.replace(/^styles\//, "")
        const code = flattenedOf(combination, module)
        return code === undefined
          ? undefined
          : kiranaFile({
              ...file,
              content: code.replaceAll(
                `@/registry/${combination.id}/`,
                "@/registry/"
              ),
            })
      })
      if (styles.length === 0 || files.includes(undefined)) continue
      // The base's key holds the first framework's files, and a framework whose markup reads
      // other handles has a key of its own (`react/kirana`), which its projects take first.
      const build = (builds[combination.style] ??= {})
      const first = build[combination.base]
      if (!first) build[combination.base] = files as KiranaFile[]
      else if (files.some((file, at) => codeOf(file!) !== codeOf(first[at]!)))
        build[`${combination.framework}/${combination.base}`] =
          files as KiranaFile[]
    }
    items.push({
      $schema: KIRANA_ITEM,
      name: item.name,
      type: kindOf(item),
      version,
      title: item.title,
      description: item.description,
      kirana,
      ...(registryDependencies.length > 0 ? { registryDependencies } : {}),
      ...(Object.keys(dependencies).length > 0 ? { dependencies } : {}),
      ...(axes.length > 0 ? { axes } : {}),
      ...(design
        ? design
        : {
            ...(styles.length > 0 ? { styles: styles.map(kiranaFile) } : {}),
            ...(listsBases ? { frameworks } : {}),
            ...(shared.length > 0 ? { files: shared.map(kiranaFile) } : {}),
            ...(Object.keys(builds).length > 0
              ? { flattened: { axis: "style", builds } }
              : {}),
          }),
      ...(kindOf(item) === "design-system" ? { design: designOf() } : {}),
      ...(item.setup ? { setup: item.setup } : {}),
    })
  }

  // A font item per family of the font axes, `font-<name>`, as shadcn/ui names its font items: the
  // package its files come from, its family and the stylesheet to import.
  for (const name of FONTS) {
    const font = FONT_INFO[name]
    const range = versions(font.dependency)
    if (!range) {
      problems.push(`font-${name}: no version for ${font.dependency}`)
      continue
    }
    items.push({
      $schema: KIRANA_ITEM,
      name: `font-${name}`,
      type: "font",
      version,
      title: font.title,
      description: `The ${font.title} family, from Fontsource, for the font and heading font axes.`,
      kirana,
      dependencies: { [font.dependency]: range },
      font: { family: font.family, import: font.dependency },
    })
  }

  for (const item of items) item.version = versionOf(item, version)

  const index: KiranaIndex = {
    $schema: KIRANA_INDEX,
    name: "Kirana UI",
    homepage: "https://ui.kirana.style",
    // What `kirana-style ui` takes for a project that names no base, on the project's runtime.
    defaultBase: indexDefaultBases(),
    // A project on the framework's other major is refused such a base, and told which fit.
    requires: BASE_RUNTIMES,
    items: items.map((item) => ({
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      version: item.version,
      ...(item.frameworks
        ? {
            frameworks: Object.fromEntries(
              Object.entries(item.frameworks).map(([framework, bases]) => [
                framework,
                Object.keys(bases!),
              ])
            ),
          }
        : {}),
    })),
  }
  if (!designSystem) throw new Error("the registry has no design system item")
  return { items, index, problems, designSystem }
}
