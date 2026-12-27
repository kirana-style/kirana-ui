/**
 * Each component's conditional properties, for its pages' "Overriding styles": on every framework
 * and base, each part that merges its caller's `sx` with styles of its own, and the properties those
 * styles set under a condition, the condition in words. A caller's plain value replaces only a
 * property's value without a condition, so these are the properties an override has to write under
 * the same condition, or drop with `"*": null`.
 *
 * Read as an installed project has them: the part's styles are found where its markup merges them
 * with the caller's `sx` (`styleProps(a, b, sx)`, `sx={[a, sx]}`, `:sx="[a, sx]"`, `partSx(a,
 * this.sx())`), and each style module is flattened for the base and every style with the builder's
 * own flattener (`packages/builder/src/flatten.ts`), so a condition is one the page's base writes.
 *
 * The builder evaluates a style module with a stand-in for `@kirana-style/core`
 * (`packages/builder/src/evaluate.ts`) that replaces the package for every module the process loads
 * after it, so this runs in a process of its own: `bun scripts/style-conditions.ts` prints the
 * tables as JSON (`StyleConditions`), which the content task reads (`style-conditions-data.ts`).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { basename, join } from "node:path"
import { fileURLToPath } from "node:url"

import { handlesOf } from "../../../packages/builder/src/check.ts"
import {
  argumentsAt,
  choicesOf,
} from "../../../packages/builder/src/compose.ts"
import {
  evaluate,
  installStub,
  tagStates,
} from "../../../packages/builder/src/evaluate.ts"
import type { Base, Classify } from "../../../packages/builder/src/flatten.ts"
import {
  classifier,
  flattenHandle,
  flattenRecipe,
} from "../../../packages/builder/src/flatten.ts"
import {
  FRAMEWORK_BASES,
  ITEMS,
  STYLES,
} from "../../../packages/builder/src/items.ts"
import type {
  RecipeHandle,
  StyleHandle,
  StyleObject,
} from "../../../packages/builder/src/kirana-stub.ts"
import type { Marker } from "../../../packages/builder/src/markers.ts"
import {
  hasMarker,
  only,
  split,
} from "../../../packages/builder/src/markers.ts"
import {
  entriesOf,
  isNestedStyleKey,
  mergeStyles,
} from "../../../packages/builder/src/styles.ts"

import type {
  Condition,
  PartConditions,
  StyleConditions,
} from "./style-conditions-data.ts"

const REGISTRY = fileURLToPath(new URL("../../../registry/", import.meta.url))

// The stand-in for Kirana before any style module loads, and the states it reads tagged with
// their base, as the builder does.
installStub()
await tagStates(join(REGISTRY, "core", "states.ts"))

type RecipeConfig = {
  base?: StyleObject
  variants?: Record<string, Record<string, StyleObject>>
}

// Every style module's handles by their path (`dialog.content`) and its recipes by name, each with
// its module (`dialog`) and its place among them, the order the module declares them in.
const handles = new Map<string, StyleHandle>()
const recipes = new Map<string, RecipeHandle>()
const owners = new Map<string, { module: string; order: number }>()
for (const file of readdirSync(join(REGISTRY, "styles")).sort()) {
  if (!file.endsWith(".styles.ts")) continue
  const module = file.slice(0, -".styles.ts".length)
  const exports = await evaluate(join(REGISTRY, "styles", file))
  for (const [name, value] of Object.entries(exports))
    if ((value as RecipeHandle | undefined)?.kind === "recipe") {
      recipes.set(name, value as RecipeHandle)
      owners.set(name, { module, order: owners.size })
    }
  for (const [path, handle] of handlesOf(exports)) {
    handles.set(path, handle)
    owners.set(path, { module, order: owners.size })
  }
}

// The breakpoints by their query, to name one (`sm`) where a style reads it.
const { breakpoint } = (await evaluate(
  join(REGISTRY, "core", "scales.ts")
)) as {
  breakpoint: Record<string, string>
}
const BREAKPOINTS = new Map(
  Object.entries(breakpoint).map(([name, query]) => [query, name])
)

/** A selector as a reader writes it in a sentence: an attribute without its brackets. */
const bare = (selector: string) =>
  /^\[[^\]]+\]$/.test(selector) ? selector.slice(1, -1) : selector

/** A selector's parts that name another component: `[data-slot="button-group"]` is `button-group`. */
const slotsIn = (selector: string) => [
  ...new Set(
    [...selector.matchAll(/\[data-slot="([^"]+)"\]/g)].map((match) => match[1]!)
  ),
]

/** What the `ui` relation on `<html>` reads, besides the style, in words. */
const AXES: Record<string, string> = {
  '[data-mode="dark"]': "dark",
  '[data-mode="light"]': "light",
  '[data-menu-color^="inverted"]': "inverted menus",
  '[data-menu-color$="translucent"]': "translucent menus",
  "[data-pointer]": "pointer on buttons",
}

/** A relation's read in words: `inside \`card\``, with what it asks of the anchor. */
function relationWords(marker: Extract<Marker, { kind: "read" }>): string {
  if (marker.relation === "ui")
    return AXES[marker.condition] ?? `\`${marker.condition}\` on \`<html>\``
  const where = {
    within: "inside",
    parent: "child of",
    after: "after",
    before: "before",
  }[marker.how]
  const asked = plainText(marker.condition)
  return asked
    ? `${where} \`${marker.relation}\` with ${words(asked).text}`
    : `${where} \`${marker.relation}\``
}

/** A condition with its markers written out: a state key as its key. */
function plainText(condition: string): string {
  return split(condition)
    .map((part) =>
      typeof part === "string"
        ? part
        : part.kind === "state"
          ? part.key
          : part.kind === "read"
            ? relationWords(part)
            : ""
    )
    .join("")
}

/** How long a selector may be and still be shown as it is written. */
const SHORT = 80

/**
 * One condition in words (`open`, `hover`, `data-orientation="vertical"`, `dark`, `from sm`,
 * `inside \`card\``), code in backticks, and the condition as it is written where that is short
 * enough to copy. `long` is a selector the registry writes for a composition (a button group's
 * joined corners), too long to show.
 */
function words(condition: string): Condition & { long?: true } {
  const marker = only(condition)
  if (marker?.kind === "read") return { text: relationWords(marker) }
  const text = plainText(condition)
  if (text.length > SHORT) return { text, long: true }
  const named = (said: string) => ({ text: said, key: text })
  if (text === "@media (prefers-color-scheme: dark)")
    return named("dark (system)")
  if (text === "@media (prefers-reduced-motion: reduce)")
    return named("reduced motion")
  const size = BREAKPOINTS.get(text)
  if (size) return named(`from \`${size}\``)
  if (text.startsWith("@")) return named(`\`${text}\``)
  if (text === ":dir(rtl)") return named("right to left")
  if (text === ":dir(ltr)") return named("left to right")
  // A pseudo-class: `:hover` is hover.
  if (/^:[a-z-]+$/.test(text)) return named(text.slice(1))
  // A boolean attribute a headless library writes: `[data-open]` is open.
  const flag = /^\[data-([a-z-]+)\]$/.exec(text)?.[1]
  if (flag && flag !== "slot") return named(flag.replaceAll("-", " "))
  // A library's state: `[data-state="open"]` is open.
  const state = /^\[data-state="([a-z-]+)"\]$/.exec(text)?.[1]
  if (state) return named(state.replaceAll("-", " "))
  if (/^\[[^\]]+\]$/.test(text)) return named(`\`${bare(text)}\``)
  // Where it sits: inside another component, or one of its children.
  const inside = /^:is\((\[data-slot="[^"]+"\])\s+\*\)$/.exec(text)?.[1]
  if (inside) return named(`inside \`${slotsIn(inside)[0]}\``)
  const child = /^:is\((\[data-slot="[^"]+"\])\s*>\s*\*\)$/.exec(text)?.[1]
  if (child) return named(`child of \`${slotsIn(child)[0]}\``)
  return named(`\`${text}\``)
}

/**
 * A set of conditions, each in words, joined. A set with a selector too long to show that reads an
 * ancestor component (`:is([data-slot="button-group"]… > …)`) is where the part sits in it: named
 * by it (`in \`button-group\``), the set's other conditions being that one's details.
 */
function wordsFor(path: readonly string[]): Counted {
  const each = path.map(words)
  const within = each.find(
    (condition) =>
      condition.long && condition.text.startsWith(':is([data-slot="')
  )
  if (within) {
    const slot = `in \`${slotsIn(within.text)[0]}\``
    return { text: slot, set: [slot] }
  }
  const unique = each
    .map((condition) =>
      condition.long
        ? { text: `\`${condition.text.slice(0, SHORT)}…\`` }
        : condition
    )
    .filter(
      (condition, index, all) =>
        all.findIndex((other) => other.text === condition.text) === index
    )
  const keys = unique.map((condition) => condition.key)
  // The set as it is written, when its words are not already that.
  const adds = unique.some(
    (condition) =>
      condition.key &&
      ![condition.key, bare(condition.key)].includes(
        condition.text.replaceAll("`", "")
      )
  )
  return {
    text: unique.map((condition) => condition.text).join(" + "),
    ...(adds && keys.every(Boolean) ? { key: keys.join(" + ") } : {}),
    set: unique.map((condition) => condition.text),
  }
}

/** A condition set while the tables are made: each of its conditions' words, to compare sets by. */
type Counted = Condition & { set: string[] }

/**
 * A style object's conditional properties: for each, its condition sets in words. A pseudo-element's
 * properties are named under it (`::placeholder color`); a style for another element (`select`) is
 * not the part's, so an `sx` on the part does not reach it.
 */
function conditionalOf(style: StyleObject, into: Table, prefix = "") {
  for (const [key, value] of Object.entries(style)) {
    if (isNestedStyleKey(key)) {
      if (key.startsWith("::") && value && typeof value === "object")
        conditionalOf(value as StyleObject, into, `${prefix}${key} `)
      continue
    }
    // A context token is a custom property, named as a style writes it: `[ctx.iconSize]`.
    const token = only(key)
    const name = token?.kind === "token" ? `[${token.group}.${token.key}]` : key
    if (hasMarker(name)) continue
    for (const entry of entriesOf(value)) {
      if (!entry.path.length) continue
      const property = `${prefix}${name}`
      const conditions = into.get(property) ?? new Map<string, Counted>()
      const condition = wordsFor(entry.path)
      conditions.set(condition.text, condition)
      into.set(property, conditions)
    }
  }
}

/** A recipe call's options given as literals: `button({ variant: "ghost" })`. */
function literalOptions(call: string): Record<string, string> {
  return Object.fromEntries(
    [...call.matchAll(/(\w+):\s*"([^"]+)"/g)].map((match) => [
      match[1]!,
      match[2]!,
    ])
  )
}

type Composed =
  | { kind: "handle"; path: string }
  | { kind: "recipe"; name: string; options: Record<string, string> }

/**
 * What a part merges before its caller's `sx`, from one argument of the composition. `aliases` are
 * the file's names for a style module's exports (`import { toast as styles }`).
 */
function composedOf(
  argument: string,
  aliases: ReadonlyMap<string, string>
): Composed[] {
  const text = argument.replace(/^.*&&\s*/, "").trim()
  if (text.startsWith("["))
    return argumentsAt(text, 0).flatMap((inner) => composedOf(inner, aliases))
  return choicesOf(text).flatMap((choice): Composed[] => {
    const [first = "", ...rest] = choice.trim().split(".")
    const named = [aliases.get(first) ?? first, ...rest].join(".")
    const call = /^([\w$]+)\((.*)\)$/s.exec(named)
    if (call && recipes.has(call[1]!))
      return [
        { kind: "recipe", name: call[1]!, options: literalOptions(call[2]!) },
      ]
    return handles.has(named) ? [{ kind: "handle", path: named }] : []
  })
}

/** A file's names for what it imports from style modules under another name. */
function aliasesIn(text: string): Map<string, string> {
  const aliases = new Map<string, string>()
  for (const [, names] of text.matchAll(
    /import\s*\{([^}]*)\}\s*from\s*["'][^"']*\.styles["']/g
  ))
    for (const [, name, alias] of names!.matchAll(/(\w+)\s+as\s+(\w+)/g))
      aliases.set(alias!, name!)
  return aliases
}

/** The caller's style as each framework's part hands it on. */
const CALLER =
  /^(?:(?:props|local|rest|others|this)\.)?(?:sx|className|class)(?:\(\))?(?:\s+as\s+Sx)?$/

/** Where a composition starts: the character after it is its first argument. */
const OPENERS = /styleProps\(|partSx\(|sx=\{\[|:sx="\[/g

/** A file's text without its comments. */
const uncommented = (text: string) =>
  text.replace(/(^|\s)\/\*[\s\S]*?\*\//gm, "$1").replace(/^\s*\/\/.*$/gm, "")

/**
 * The part a composition at `at` belongs to: a Vue or Svelte component is its file, a React or
 * Solid part the function around it, an Angular part its class.
 */
function partAt(file: string, text: string, at: number): string | undefined {
  if (/\.(vue|svelte)$/.test(file)) return basename(file).replace(/\.\w+$/, "")
  const before = text.slice(0, at)
  const pattern = file.endsWith(".ts")
    ? /(?:^|\n)(?:export\s+)?class\s+([A-Z]\w*)/g
    : /(?:^|\n)(?:export\s+)?(?:function\s+([A-Z]\w*)|const\s+([A-Z]\w*)\s*[:=])/g
  let name: string | undefined
  for (const match of before.matchAll(pattern)) name = match[1] ?? match[2]
  return name
}

/** Each part of a markup file and what it merges with its caller's `sx`, in the file's order. */
function partsOf(file: string): Map<string, Composed[]> {
  const text = uncommented(readFileSync(file, "utf8"))
  const aliases = aliasesIn(text)
  const parts = new Map<string, Composed[]>()
  for (const match of text.matchAll(OPENERS)) {
    const open = match.index + match[0].length - 1
    const args = argumentsAt(text, open)
    if (!args.some((argument) => CALLER.test(argument))) continue
    const composed = args
      .filter((argument) => !CALLER.test(argument))
      .flatMap((argument) => composedOf(argument, aliases))
    if (!composed.length) continue
    const part = partAt(file, text, match.index)
    if (!part) continue
    const known = parts.get(part) ?? []
    for (const each of composed)
      if (
        !known.some((other) => JSON.stringify(other) === JSON.stringify(each))
      )
        known.push(each)
    parts.set(part, known)
  }
  return parts
}

/** The files an item's markup is on one base: `ui/dialog.tsx`, or every file of `ui/dialog/`. */
function markupFiles(files: readonly string[]): string[] {
  return files
    .filter((file) => file.startsWith("bases/"))
    .flatMap((file) => {
      if (!file.endsWith("/*")) return [join(REGISTRY, file)]
      const folder = join(REGISTRY, file.slice(0, -2))
      return existsSync(folder)
        ? readdirSync(folder)
            .filter((name) => /\.(vue|svelte|tsx?)$/.test(name))
            .sort()
            .map((name) => join(folder, name))
        : []
    })
}

/** Each conditional property's conditions, by their words. */
type Table = Map<string, Map<string, Counted>>

/** What a part's style is, merged: without a recipe's options, and with each of them. */
type Branch = { option?: string; style: StyleObject }

/** A part's conditional properties in one style on one base. */
function tableOf(composed: readonly Composed[], classify: Classify): Table {
  // The handles merged in order, every branch; a recipe's options each branch off the style as
  // it is without them.
  let branches: Branch[] = [{ style: {} }]
  for (const each of composed) {
    if (each.kind === "handle") {
      const own = flattenHandle(
        handles.get(each.path)!,
        classify
      ).styles.reduce(mergeStyles, {})
      branches = branches.map((branch) => ({
        ...branch,
        style: mergeStyles(branch.style, own),
      }))
      continue
    }
    const config = flattenRecipe(recipes.get(each.name)!, classify)
      .config as RecipeConfig
    branches = branches.map((branch) => ({
      ...branch,
      style: mergeStyles(branch.style, config.base ?? {}),
    }))
    const plain = branches[0]!.style
    for (const [group, options] of Object.entries(config.variants ?? {}))
      for (const [option, style] of Object.entries(options))
        if (!each.options[group] || each.options[group] === option)
          branches.push({
            option: `${group}=${option}`,
            style: mergeStyles(plain, style),
          })
  }
  const into: Table = new Map()
  conditionalOf(branches[0]!.style, into)
  // A condition only some options set: named with them.
  const added = new Map<
    string,
    Map<string, { condition: Counted; options: string[] }>
  >()
  for (const { option, style } of branches.slice(1)) {
    const table: Table = new Map()
    conditionalOf(style, table)
    for (const [property, conditions] of table)
      for (const [text, condition] of conditions) {
        if (into.get(property)?.has(text)) continue
        const byText = added.get(property) ?? new Map()
        const known = byText.get(text) ?? { condition, options: [] }
        known.options.push(option!)
        byText.set(text, known)
        added.set(property, byText)
      }
  }
  for (const [property, byText] of added) {
    const conditions = into.get(property) ?? new Map<string, Counted>()
    for (const [text, { condition, options }] of byText)
      conditions.set(text, { ...condition, variants: options })
    into.set(property, conditions)
  }
  return into
}

/** Whether every style or option `narrow` names is one `wide` names (none named is all of them). */
const covers = (wide?: string[], narrow?: string[]) =>
  !wide || (!!narrow && narrow.every((each) => wide.includes(each)))

/**
 * Of a property's condition sets, those no smaller one holds around: where `hover` is listed,
 * `hover + aria-invalid="true"` only says more of the same place, unless it is set in a style or
 * an option the smaller one is not.
 */
function outermost(conditions: Counted[]): Counted[] {
  return conditions.filter(
    (condition) =>
      !conditions.some(
        (other) =>
          other !== condition &&
          other.set.length < condition.set.length &&
          other.set.every((text) => condition.set.includes(text)) &&
          covers(other.styles, condition.styles) &&
          covers(other.variants, condition.variants)
      )
  )
}

/** A property's conditions, each set once. */
type Row = [property: string, conditions: Condition[]]

/** A part's table in every style: a condition only some styles set is named with them. */
function rowsOf(composed: readonly Composed[], base: Base): Row[] {
  const properties = new Map<string, Map<string, Counted>>()
  for (const style of STYLES as readonly string[])
    for (const [property, conditions] of tableOf(
      composed,
      classifier({ style, base })
    ))
      for (const [text, condition] of conditions) {
        const known = properties.get(property) ?? new Map<string, Counted>()
        const seen = known.get(text) ?? { ...condition, styles: [] }
        seen.styles!.push(style)
        known.set(text, seen)
        properties.set(property, known)
      }
  return [...properties].map(([property, conditions]) => [
    property,
    outermost(
      [...conditions.values()].map((condition) =>
        condition.styles!.length === STYLES.length
          ? { ...condition, styles: undefined }
          : condition
      )
    ).map(published),
  ])
}

/** A condition as the page reads it: its words, its key, and the styles and options that set it. */
const published = (condition: Counted): Condition => ({
  text: condition.text,
  ...(condition.key ? { key: condition.key } : {}),
  ...(condition.styles ? { styles: condition.styles } : {}),
  ...(condition.variants ? { variants: condition.variants } : {}),
})

/** Properties set under the same conditions, one row: a shimmer's dozen are one. */
function grouped(rows: readonly Row[]): PartConditions["rows"] {
  const byConditions = new Map<string, PartConditions["rows"][number]>()
  for (const [property, conditions] of rows) {
    const key = JSON.stringify(conditions)
    const known = byConditions.get(key)
    if (known) known[0].push(property)
    else byConditions.set(key, [[property], conditions])
  }
  return [...byConditions.values()]
}

/** The components with a page of their own, whose tables another page can point to. */
const PAGES = fileURLToPath(
  new URL("../content/docs/components/", import.meta.url)
)
const hasPage = (name: string) => existsSync(join(PAGES, `${name}.md`))

/** The module a composed style comes from, and its place there. */
const ownerOf = (each: Composed) =>
  owners.get(each.kind === "handle" ? each.path : each.name)!
const moduleOf = (each: Composed) => ownerOf(each).module

/** Each component's pages' tables, by item and `framework/base`. */
function build(): StyleConditions {
  const titles = new Map(ITEMS.map((item) => [item.name, item.title]))
  const result: StyleConditions = {}
  for (const item of ITEMS) {
    if (item.type !== "registry:ui") continue
    for (const entry of FRAMEWORK_BASES) {
      const files = item.files({
        ...entry,
        id: `${entry.bases}-nova`,
        style: "nova",
      })
      if (!files || !files.includes(`styles/${item.name}.styles.ts`)) continue
      const parts = new Map<string, Composed[]>()
      for (const file of markupFiles(files))
        for (const [part, composed] of partsOf(file))
          parts.set(part, [...(parts.get(part) ?? []), ...composed])
      const tables: { order: number; table: PartConditions }[] = []
      for (const [part, composed] of parts) {
        // Another component's style the part takes on (a button's, a question's next button): that
        // page has its table, so this one names it and lists what the part changes.
        const others = composed.filter(
          (each) => moduleOf(each) !== item.name && hasPage(moduleOf(each))
        )
        const theirs = others.length ? rowsOf(others, entry.base) : []
        const known = new Set(
          theirs.flatMap(([property, conditions]) =>
            conditions.map((condition) => `${property}\0${condition.text}`)
          )
        )
        const rows = grouped(
          rowsOf(composed, entry.base)
            .map(([property, conditions]): Row => [
              property,
              conditions.filter(
                (condition) => !known.has(`${property}\0${condition.text}`)
              ),
            ])
            .filter(([, conditions]) => conditions.length)
        )
        const also = [...new Set(others.map(moduleOf))].map((name) => ({
          name,
          title: titles.get(name) ?? name,
        }))
        if (!rows.length && !also.length) continue
        const own = composed
          .filter((each) => moduleOf(each) === item.name)
          .map((each) => ownerOf(each).order)
        tables.push({
          order: own.length ? Math.min(...own) : Number.MAX_SAFE_INTEGER,
          table: { part, rows, ...(also.length ? { also } : {}) },
        })
      }
      if (!tables.length) continue
      result[item.name] ??= {}
      // In the order the style module declares the parts' styles, the same on every framework.
      result[item.name]![`${entry.framework}/${entry.base}`] = tables
        .sort((left, right) => left.order - right.order)
        .map(({ table }) => table)
    }
  }
  return result
}

process.stdout.write(JSON.stringify(build()))
