/**
 * Which of the registry's relations a project on a style and base can read. A style module anchors
 * a relation on one handle and reads it from another (`sliderScope.anchor`, `sliderScope.within(…)`),
 * and flattening can leave the reads out: a per-base handle the base's files never read
 * (`slider.thumbAria`, `handles.ts`), an entry under another style (`[mira]: { [nativeSelectScope.parent(…)]: … }`).
 * Kirana reports an anchor nothing reads (`relation-unused`), so the flattened modules leave out the
 * anchors of a relation no file installed on the base reads, and its declaration where nothing names it.
 *
 * A project installs its items one at a time, so what reads a relation is any file any item installs
 * on the framework's base (the builds are keyed by both), not what one project holds: the style
 * modules, flattened to the style, and the markup.
 * Markup is read by name, as `handles.ts` reads it, and kept on the safe side: a file that names a
 * relation other than to anchor it reads it. A constant a module writes reads its relation wherever
 * the module is installed, whoever imports it.
 */
import { handlesOf } from "./check"
import {
  classifier,
  flattenHandle,
  flattenRecipe,
  keepsConstant,
} from "./flatten"
import type { Base } from "./flatten"
import { isRelation } from "./generate"
import type { Names } from "./generate"
import { keepsHandle, perBaseRead, sourcesFor } from "./handles"
import type { Combination, Framework, Item } from "./items"
import type { RecipeHandle } from "./kirana-stub"
import { split } from "./markers"

type Exports = Record<string, unknown>

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/** Every relation a value reads, in its keys and its values, markers nested in markers too. */
export function readsOf(value: unknown, into = new Set<string>()): Set<string> {
  if (typeof value === "string") {
    for (const part of split(value)) {
      if (typeof part === "string") continue
      if (part.kind === "read") {
        into.add(part.relation)
        readsOf(part.condition, into)
      } else if (part.kind === "fallback") readsOf(part.args, into)
    }
  } else if (Array.isArray(value)) {
    for (const member of value) readsOf(member, into)
  } else if (isObject(value)) {
    for (const [key, member] of Object.entries(value)) {
      readsOf(key, into)
      readsOf(member, into)
    }
  }
  return into
}

/** Every `recipe()` in a module's exports, as the generator finds them. */
function recipesOf(exports: Exports): RecipeHandle[] {
  const recipes: RecipeHandle[] = []
  const walk = (value: unknown) => {
    if (!isObject(value) || isRelation(value) || value.kind === "style") return
    if (value.kind === "recipe") recipes.push(value as RecipeHandle)
    else for (const member of Object.values(value)) walk(member)
  }
  for (const value of Object.values(exports)) walk(value)
  return recipes
}

/**
 * What the rest of a module's exports read, its handles and recipes aside: a constant
 * (`WRAPPER_COLLAPSED`, `OPEN.aria`) or a style object other modules spread (`checkControl`), as the
 * generator writes them, a string member another base's or style's left out (`keepsConstant`).
 */
function writtenReads(
  exports: Exports,
  keep: (value: string) => boolean,
  into: Set<string>
) {
  const walk = (value: unknown) => {
    if (typeof value === "string") {
      if (keep(value)) readsOf(value, into)
    } else if (isObject(value) && !isRelation(value) && !value.kind)
      for (const [key, member] of Object.entries(value)) {
        readsOf(key, into)
        walk(member)
      }
  }
  for (const value of Object.values(exports)) walk(value)
}

const word = (name: string) =>
  new RegExp(`\\b${name.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")}\\b`)

/** A file's text without its named imports, which name a relation without reading it. */
const IMPORTS = /\bimport\s+(?:type\s+)?\{[^}]*\}\s*from\s*["'][^"']*["']/g

export type Relations = {
  registry: string
  combinations: readonly Combination[]
  items: readonly Item[]
  /** Every style module, evaluated, by its file name. */
  modules: ReadonlyMap<string, Exports>
  names: Names
  /** The style modules an item installs on a framework's base. */
  shipped: (framework: Framework, base: Base) => ReadonlySet<string>
}

/**
 * The relations the markup installed on a base reads, and those it names at all (an anchor
 * included), which a flattened module must keep declaring.
 */
function markupOn(context: Relations, framework: Framework, base: Base) {
  const texts = sourcesFor(
    context.registry,
    framework,
    base,
    context.combinations,
    context.items
  ).map((text) => text.replace(IMPORTS, ""))
  const reads = new Set<string>()
  const named = new Set<string>()
  for (const exports of context.modules.values()) {
    for (const [name, value] of Object.entries(exports)) {
      if (!isRelation(value)) continue
      const any = word(name)
      const other = new RegExp(`${any.source}(?!\\s*\\.\\s*anchor\\b)`)
      if (texts.some((text) => any.test(text))) named.add(value.name)
      if (texts.some((text) => other.test(text))) reads.add(value.name)
    }
  }
  return { reads, named }
}

/**
 * The relations the style modules installed on a base read once flattened to a style, and those
 * the rest of what they write reads.
 */
function modulesOn(
  context: Relations,
  style: string,
  framework: Framework,
  base: Base
) {
  const classify = classifier({ style, base })
  const reads = new Set<string>()
  for (const module of context.shipped(framework, base)) {
    const exports = context.modules.get(module)!
    const handles = handlesOf(exports)
    const read = perBaseRead(
      context.registry,
      framework,
      base,
      context.combinations,
      context.items,
      handles.keys()
    )
    for (const [path, handle] of handles)
      if (keepsHandle(path, read))
        readsOf(flattenHandle(handle, classify).styles, reads)
    for (const recipe of recipesOf(exports))
      readsOf(flattenRecipe(recipe, classify).config, reads)
    // What else the module writes keeps its relations whole: its reads need the declaration, and
    // a read with no anchor is not a module to write, though Kirana counts it as no read.
    writtenReads(exports, (value) => keepsConstant(value, classify), reads)
  }
  return reads
}

/**
 * The style modules' relations nothing installed on a style and base reads (`relations`), and of
 * those the ones whose declaration can go (`declarations`): no markup names them and no module but
 * their own exports them.
 */
export function unreadRelations(
  context: Relations,
  style: string,
  framework: Framework,
  base: Base
): { relations: Set<string>; declarations: Set<string> } {
  const markup = markupOn(context, framework, base)
  const read = modulesOn(context, style, framework, base)
  for (const relation of markup.reads) read.add(relation)
  const exportedElsewhere = new Set<string>()
  for (const [module, exports] of context.modules)
    for (const value of Object.values(exports))
      if (
        isRelation(value) &&
        context.names.relations.get(value.name)?.module !== module
      )
        exportedElsewhere.add(value.name)
  const relations = new Set<string>()
  const declarations = new Set<string>()
  for (const [relation, { module }] of context.names.relations) {
    if (!module.endsWith(".styles.ts") || read.has(relation)) continue
    relations.add(relation)
    if (!markup.named.has(relation) && !exportedElsewhere.has(relation))
      declarations.add(relation)
  }
  return { relations, declarations }
}

/**
 * Each import of one flattened style module from another (`import { fieldScope } from
 * "./field-scope.styles"`) that the other no longer exports, among the modules a combination
 * installs: a relation's declaration left out where a module still names it.
 */
export function unresolvedImports(
  combination: string,
  installed: Iterable<string>,
  code: (module: string) => string
): string[] {
  const modules = new Set(installed)
  const exported = new Map<string, Set<string>>()
  const exportsOf = (module: string) => {
    if (!exported.has(module)) {
      const text = code(module)
      const names = new Set(
        [...text.matchAll(/^export const ([\w$]+)/gm)].map((match) => match[1]!)
      )
      for (const [, list] of text.matchAll(/^export \{([^}]*)\}/gm))
        for (const entry of list!.split(","))
          names.add(
            entry
              .trim()
              .split(/\s+as\s+/)
              .pop()!
          )
      exported.set(module, names)
    }
    return exported.get(module)!
  }
  const problems: string[] = []
  for (const module of modules)
    for (const [, list, from] of code(module).matchAll(
      /^import \{([^}]*)\} from "\.\/([^"]+\.styles)"/gm
    )) {
      const other = `${from}.ts`
      for (const entry of list!.split(",")) {
        const name = entry.trim().split(/\s+as\s+/)[0]!
        if (name && !exportsOf(other).has(name))
          problems.push(
            `${combination}: ${module} imports ${name} from ${other}, which its flattened module does not export`
          )
      }
    }
  return problems
}
