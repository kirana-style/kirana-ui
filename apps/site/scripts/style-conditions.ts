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
 * Where that `sx` goes on to another of the base's components (a toast's action drawn as a
 * `<Button variant="outline">`, on Angular a `<button kuiButton>`), that component's own style
 * comes first, with the options its element gives, as it merges the part's after its own; an
 * Angular part takes on the styles of the class it extends. The text is read with
 * `src/lib/style-conditions.ts`.
 *
 * The builder evaluates a style module with a stand-in for `@kirana-style/core`
 * (`packages/builder/src/evaluate.ts`) that replaces the package for every module the process loads
 * after it, so this runs in a process of its own: `bun scripts/style-conditions.ts` prints the
 * tables as JSON (`StyleConditions`), which the content task reads (`style-conditions-data.ts`).
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join } from "node:path"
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
import { hasMarker, only } from "../../../packages/builder/src/markers.ts"
import {
  entriesOf,
  isNestedStyleKey,
  mergeStyles,
} from "../../../packages/builder/src/styles.ts"

import type {
  Counted,
  PartConditions,
  Row,
  StyleConditions,
} from "../src/lib/style-conditions.ts"
import {
  CALLER,
  HANDED,
  OPENERS,
  aliasesIn,
  elementAt,
  grouped,
  importOf,
  literalOptions,
  outermost,
  partAt,
  published,
  selectorAttributes,
  uncommented,
  withInherited,
  wordsFor,
} from "../src/lib/style-conditions.ts"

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
      const condition = wordsFor(entry.path, BREAKPOINTS)
      conditions.set(condition.text, condition)
      into.set(property, conditions)
    }
  }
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

/** A base's components: what a part may draw with its caller's `sx`, besides its own elements. */
const COMPONENTS = /\/registry\/bases\/[^/]+\/ui\//

/**
 * The file of the component `name` that `file` imports from `from`: `./button` is `button.tsx`,
 * `../button` the folder's `Button.vue` or `Button.svelte`.
 */
function componentFile(
  file: string,
  from: string,
  name: string
): string | undefined {
  const path = join(dirname(file), from).replace(/\/index\.[jt]s$/, "")
  const folder = existsSync(path) && statSync(path).isDirectory()
  return (
    folder
      ? [".vue", ".svelte", ".tsx", ".ts"].map((ext) => join(path, name + ext))
      : [path, `${path}.tsx`, `${path}.ts`]
  ).find((each) => existsSync(each) && statSync(each).isFile())
}

/** Each Angular base's directives by the attributes their selectors match: its file and class. */
const DIRECTIVES = new Map<
  string,
  Map<string, { file: string; part: string }>
>()
function directivesIn(folder: string) {
  const known = DIRECTIVES.get(folder)
  if (known) return known
  const directives = new Map<string, { file: string; part: string }>()
  for (const name of readdirSync(folder).filter((each) =>
    each.endsWith(".ts")
  )) {
    const file = join(folder, name)
    const text = uncommented(readFileSync(file, "utf8"))
    for (const match of text.matchAll(
      /selector:\s*["'`]([^"'`]+)["'`][\s\S]*?\nclass\s+([A-Z]\w*)/g
    ))
      for (const attribute of selectorAttributes(match[1]!))
        directives.set(attribute, { file, part: match[2]! })
  }
  DIRECTIVES.set(folder, directives)
  return directives
}

/**
 * The component an element is, when it is another of the base's: a tag imported from its `ui/`
 * (`<Button>`), or on Angular an attribute one of its directives' selectors matches
 * (`<button kuiButton>`).
 */
function componentOf(
  file: string,
  text: string,
  element: NonNullable<ReturnType<typeof elementAt>>
): { file: string; part: string } | undefined {
  if (file.endsWith(".ts") && COMPONENTS.test(file)) {
    const directives = directivesIn(dirname(file))
    for (const attribute of element.bare) {
      const directive = directives.get(attribute)
      if (directive) return directive
    }
  }
  if (!/^[A-Z]/.test(element.name)) return undefined
  const from = importOf(text, element.name.split(".")[0]!)
  const target = from?.startsWith(".")
    ? componentFile(file, from, element.name)
    : undefined
  return target && COMPONENTS.test(target)
    ? { file: target, part: element.name }
    : undefined
}

/**
 * What the element around `at` merges before what it is given, when it is another of the base's
 * components: its own part's composition, a recipe taking the options the element gives as text
 * (`variant="outline"`) where the component's call leaves them open.
 */
function componentAt(file: string, text: string, at: number): Composed[] {
  const element = elementAt(text, at)
  const target = element && componentOf(file, text, element)
  if (
    !target ||
    (target.file === file && target.part === partAt(file, text, at))
  )
    return []
  return (partsOf(target.file).get(target.part) ?? []).map((each) =>
    each.kind === "recipe"
      ? { ...each, options: { ...element.attributes, ...each.options } }
      : each
  )
}

/** Each markup file's parts, read once: a component another part draws is read for each. */
const PARTS = new Map<string, Map<string, Composed[]>>()

/**
 * Each part of a markup file and what it merges with its caller's `sx`, in the file's order: the
 * component it hands that `sx` to first, when it is another of the base's, then its own styles.
 */
function partsOf(file: string): Map<string, Composed[]> {
  const read = PARTS.get(file)
  if (read) return read
  const parts = new Map<string, Composed[]>()
  // Before reading it: a component of the same file that another part draws is read from it.
  PARTS.set(file, parts)
  const text = uncommented(readFileSync(file, "utf8"))
  const aliases = aliasesIn(text)
  const add = (
    into: Map<string, Composed[]>,
    at: number,
    composed: readonly Composed[]
  ) => {
    if (!composed.length) return
    const part = partAt(file, text, at)
    if (!part) return
    const known = into.get(part) ?? []
    for (const each of composed)
      if (
        !known.some((other) => JSON.stringify(other) === JSON.stringify(each))
      )
        known.push(each)
    into.set(part, known)
  }
  const compositions = [...text.matchAll(OPENERS)].flatMap((match) => {
    const args = argumentsAt(text, match.index + match[0].length - 1)
    if (!args.some((argument) => CALLER.test(argument))) return []
    const own = args
      .filter((argument) => !CALLER.test(argument))
      .flatMap((argument) => composedOf(argument, aliases))
    return [{ at: match.index, own }]
  })
  // Each part's own styles first, which a component of the same file reads when another part
  // draws it; then, for every part, what the component it draws merges ahead of them.
  for (const { at, own } of compositions) add(parts, at, own)
  const drawn = new Map<string, Composed[]>()
  for (const { at, own } of compositions)
    add(drawn, at, [...componentAt(file, text, at), ...own])
  // The caller's `sx` handed on whole: the part's style is the component's it is given to.
  for (const match of text.matchAll(HANDED))
    if (CALLER.test((match[1] ?? match[2] ?? match[3] ?? "").trim()))
      add(drawn, match.index, componentAt(file, text, match.index))
  parts.clear()
  for (const [part, composed] of withInherited(text, drawn))
    parts.set(part, composed)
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

/**
 * A handle's style or a recipe's configuration flattened for one style and base, once: the parts
 * that take on a Button's style read the same one again and again.
 */
const FLAT = new Map<string, StyleObject | RecipeConfig>()
function flattened(each: Composed, classify: Classify, at: string) {
  const key = `${at}\0${each.kind}\0${each.kind === "handle" ? each.path : each.name}`
  let flat = FLAT.get(key)
  if (!flat) {
    flat =
      each.kind === "handle"
        ? flattenHandle(handles.get(each.path)!, classify).styles.reduce(
            mergeStyles,
            {}
          )
        : (flattenRecipe(recipes.get(each.name)!, classify)
            .config as RecipeConfig)
    FLAT.set(key, flat)
  }
  return flat
}

/** A part's conditional properties in one style on one base (`at`, `style/base`). */
function tableOf(
  composed: readonly Composed[],
  classify: Classify,
  at: string
): Table {
  // The handles merged in order, every branch; a recipe's options each branch off the style as
  // it is without them.
  let branches: Branch[] = [{ style: {} }]
  for (const each of composed) {
    if (each.kind === "handle") {
      const own = flattened(each, classify, at) as StyleObject
      branches = branches.map((branch) => ({
        ...branch,
        style: mergeStyles(branch.style, own),
      }))
      continue
    }
    const config = flattened(each, classify, at) as RecipeConfig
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

/** A part's table in every style: a condition only some styles set is named with them. */
function rowsOf(composed: readonly Composed[], base: Base): Row[] {
  const properties = new Map<string, Map<string, Counted>>()
  for (const style of STYLES as readonly string[])
    for (const [property, conditions] of tableOf(
      composed,
      classifier({ style, base }),
      `${style}/${base}`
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
