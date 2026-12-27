/**
 * A component's "Overriding styles" on its pages, the parts of it that read text alone: the
 * section a page's source takes (`withStyleConditions`), its markdown twin
 * (`plainStyleConditions`), and how the generator (`scripts/style-conditions.ts`) reads the
 * registry's markup and writes a condition in words. The generator evaluates the style modules
 * and flattens them; everything here is given what it reads.
 */
import type {
  Condition,
  PartConditions,
} from "@workspace/docs-ui/markdown/style-conditions-text.ts"
import {
  INTRO,
  alsoEnding,
  optionsText,
  titled,
} from "@workspace/docs-ui/markdown/style-conditions-text.ts"

import { basename } from "node:path"

import type { Marker } from "../../../../packages/builder/src/markers.ts"
import { only, split } from "../../../../packages/builder/src/markers.ts"

export type { Condition, PartConditions }

/** By item, then `framework/base`. */
export type StyleConditions = Record<string, Record<string, PartConditions[]>>

/** The section's heading, which the design system's pages link to as `#overriding-styles`. */
export const HEADING = "Overriding styles"

/** The page on overriding a component's style, which the section links. */
export const GUIDE = "/docs/kirana/writing-a-style#change-one-use"

/**
 * A page's source with its "Overriding styles" section: after the API reference (before the next
 * section, or at the end), or at the end when it has none. Nothing when the part has no conditional
 * property on this base.
 */
export function withStyleConditions(
  page: string,
  parts: readonly PartConditions[] | undefined
): string {
  if (!parts?.length) return page
  const section = [
    `## ${HEADING}`,
    "",
    `<!-- ::style-conditions guide="${GUIDE}" parts="${encodeURIComponent(JSON.stringify(parts))}" -->`,
    "",
  ].join("\n")
  const lines = page.split("\n")
  // Outside code fences, the API reference's heading, then the next section's.
  let fenced = false
  let reference = -1
  let next = -1
  lines.forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    if (fenced || next >= 0) return
    if (reference < 0 && /^## API Reference\s*$/.test(line)) reference = index
    else if (reference >= 0 && line.startsWith("## ")) next = index
  })
  if (next >= 0)
    return [...lines.slice(0, next), section, ...lines.slice(next)].join("\n")
  return `${page.trimEnd()}\n\n${section}`
}

/** A condition as the twin writes it: its words, then where it is written and who sets it. */
function plainCondition(condition: Condition) {
  const notes = [
    condition.variants?.length ? `for ${optionsText(condition.variants)}` : "",
    condition.styles?.length
      ? `in ${condition.styles.map(titled).join(", ")} only`
      : "",
  ].filter(Boolean)
  return [
    condition.text,
    condition.key ? ` (\`${condition.key}\`)` : "",
    ...notes.map((note) => `, ${note}`),
  ].join("")
}

/** The section's tables as markdown, for the twin a language model reads: every style's. */
export function plainStyleConditions({
  guide = GUIDE,
  parts = "",
}: Record<string, string>) {
  const list = JSON.parse(decodeURIComponent(parts)) as PartConditions[]
  const cell = (text: string) => text.replace(/[\\|]/g, "\\$&")
  return `${INTRO} See [Writing a style](${guide}).\n\n${list
    .map(({ part, rows, also }) =>
      [
        `### ${part}`,
        ...(also?.length
          ? [
              "",
              `It takes on ${also.map((other) => `[${other.title}](/docs/components/${other.name}#overriding-styles)'s`).join(", ")}${alsoEnding(rows.length > 0)}`,
            ]
          : []),
        ...(rows.length
          ? [
              "",
              "| Property | Set under |",
              "| --- | --- |",
              ...rows.map(
                ([properties, conditions]) =>
                  `| ${properties.map((property) => `\`${property}\``).join(", ")} | ${cell(conditions.map(plainCondition).join("; "))} |`
              ),
            ]
          : []),
      ].join("\n")
    )
    .join("\n\n")}`
}

/** A selector as a reader writes it in a sentence: an attribute without its brackets. */
export const bare = (selector: string) =>
  /^\[[^\]]+\]$/.test(selector) ? selector.slice(1, -1) : selector

/** A selector's parts that name another component: `[data-slot="button-group"]` is `button-group`. */
export const slotsIn = (selector: string) => [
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

/** The breakpoints' names by their query (`@media (width >= 40rem)` is `sm`). */
export type Breakpoints = ReadonlyMap<string, string>

/** A relation's read in words: `inside \`card\``, with what it asks of the anchor. */
function relationWords(
  marker: Extract<Marker, { kind: "read" }>,
  breakpoints: Breakpoints
): string {
  if (marker.relation === "ui")
    return AXES[marker.condition] ?? `\`${marker.condition}\` on \`<html>\``
  const where = {
    within: "inside",
    parent: "child of",
    after: "after",
    before: "before",
  }[marker.how]
  const asked = plainText(marker.condition, breakpoints)
  return asked
    ? `${where} \`${marker.relation}\` with ${words(asked, breakpoints).text}`
    : `${where} \`${marker.relation}\``
}

/** A condition with its markers written out: a state key as its key, a relation's read in words. */
export function plainText(condition: string, breakpoints: Breakpoints): string {
  return split(condition)
    .map((part) =>
      typeof part === "string"
        ? part
        : part.kind === "state"
          ? part.key
          : part.kind === "read"
            ? relationWords(part, breakpoints)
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
export function words(
  condition: string,
  breakpoints: Breakpoints
): Condition & { long?: true } {
  const marker = only(condition)
  if (marker?.kind === "read")
    return { text: relationWords(marker, breakpoints) }
  const text = plainText(condition, breakpoints)
  if (text.length > SHORT) return { text, long: true }
  const named = (said: string) => ({ text: said, key: text })
  if (text === "@media (prefers-color-scheme: dark)")
    return named("dark (system)")
  if (text === "@media (prefers-reduced-motion: reduce)")
    return named("reduced motion")
  const size = breakpoints.get(text)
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

/** A condition set while the tables are made: each of its conditions' words, to compare sets by. */
export type Counted = Condition & { set: string[] }

/**
 * A set of conditions, each in words, joined. A set with a selector too long to show that reads an
 * ancestor component (`:is([data-slot="button-group"]… > …)`) is where the part sits in it: named
 * by it (`in \`button-group\``), the set's other conditions being that one's details.
 */
export function wordsFor(
  path: readonly string[],
  breakpoints: Breakpoints
): Counted {
  const each = path.map((condition) => words(condition, breakpoints))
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

/** A recipe call's options given as literals: `button({ variant: "ghost" })`. */
export function literalOptions(call: string): Record<string, string> {
  return Object.fromEntries(
    [...call.matchAll(/(\w+):\s*"([^"]+)"/g)].map((match) => [
      match[1]!,
      match[2]!,
    ])
  )
}

/** A file's names for what it imports from style modules under another name. */
export function aliasesIn(text: string): Map<string, string> {
  const aliases = new Map<string, string>()
  for (const [, names] of text.matchAll(
    /import\s*\{([^}]*)\}\s*from\s*["'][^"']*\.styles["']/g
  ))
    for (const [, name, alias] of names!.matchAll(/(\w+)\s+as\s+(\w+)/g))
      aliases.set(alias!, name!)
  return aliases
}

/** The caller's style as each framework's part hands it on. */
export const CALLER =
  /^(?:(?:props|local|rest|others|this)\.)?(?:sx|className|class)(?:\(\))?(?:\s+as\s+Sx)?$/

/** Where a composition starts: the character after it is its first argument. */
export const OPENERS = /styleProps\(|partSx\(|sx=\{\[|:sx="\[/g

/**
 * The caller's style handed on whole to an element (`sx={sx}`, `:sx="sx"`, `sx={className}`,
 * Angular's `[sx]="sx()"`): the expression, which `CALLER` tells apart from a style of the part's
 * own.
 */
export const HANDED =
  /(?<![\w:-])sx=\{([^{}]+)\}|:sx="([^"]+)"|\[sx\]="([^"]+)"/g

/**
 * The attributes an Angular directive's selector matches (`button[kuiButton], a[kuiButton]` is
 * `kuiButton`), by which a template's element is that directive.
 */
export const selectorAttributes = (selector: string) => [
  ...new Set([...selector.matchAll(/\[([\w-]+)\]/g)].map((match) => match[1]!)),
]

/** A file's text without its comments. */
export const uncommented = (text: string) =>
  text.replace(/(^|\s)\/\*[\s\S]*?\*\//gm, "$1").replace(/^\s*\/\/.*$/gm, "")

/**
 * The part a composition at `at` belongs to: a Vue or Svelte component is its file, a React or
 * Solid part the function around it, an Angular part its class.
 */
export function partAt(
  file: string,
  text: string,
  at: number
): string | undefined {
  if (/\.(vue|svelte)$/.test(file)) return basename(file).replace(/\.\w+$/, "")
  if (file.endsWith(".ts")) {
    const classes = [
      ...text.matchAll(
        /(?:^|\n)(?:export\s+)?(?:abstract\s+)?class\s+([A-Z]\w*)/g
      ),
    ]
    const around = classes.filter((match) => match.index < at).at(-1)
    // In a decorator's template: the class it decorates, which follows it.
    const decorator = Math.max(
      text.lastIndexOf("@Component(", at),
      text.lastIndexOf("@Directive(", at)
    )
    return decorator > (around?.index ?? -1)
      ? classes.find((match) => match.index > at)?.[1]
      : around?.[1]
  }
  let name: string | undefined
  for (const match of text
    .slice(0, at)
    .matchAll(
      /(?:^|\n)(?:export\s+)?(?:function\s+([A-Z]\w*)|const\s+([A-Z]\w*)\s*[:=])/g
    ))
    name = match[1] ?? match[2]
  return name
}

/**
 * Angular's parts with the styles of the class each extends (`class EditableEditTrigger extends
 * EditableTrigger`), ahead of their own; an abstract class, no part a template uses, leaves the
 * list.
 */
export function withInherited<T>(
  text: string,
  parts: ReadonlyMap<string, readonly T[]>
): Map<string, T[]> {
  const all = new Map([...parts].map(([part, list]) => [part, [...list]]))
  for (const [, part, base] of text.matchAll(
    /class\s+([A-Z]\w*)\s+extends\s+([A-Z]\w*)/g
  )) {
    const inherited = parts.get(base!)
    if (inherited) all.set(part!, [...inherited, ...(all.get(part!) ?? [])])
  }
  for (const [, name] of text.matchAll(/abstract\s+class\s+([A-Z]\w*)/g))
    all.delete(name!)
  return all
}

/**
 * An element's opening tag: its name, where it ends (its `>`), its attributes given as text, and
 * those given no value (an Angular directive's selector, `kuiButton`).
 */
type Tag = {
  name: string
  end: number
  attributes: Record<string, string>
  bare: string[]
}

/**
 * The opening tag at `start` (a `<` in markup), read past what its attributes hold: braces,
 * brackets, parentheses and quotes, so an arrow's `>` or a nested element does not end it.
 */
function tagAt(text: string, start: number): Tag | undefined {
  const name = /^<([A-Za-z][\w.:-]*)/.exec(text.slice(start, start + 120))?.[1]
  if (!name) return undefined
  const attributes: Record<string, string> = {}
  const valueless: string[] = []
  let depth = 0
  for (let at = start + 1 + name.length; at < text.length; at++) {
    const char = text[at]!
    if (depth === 0 && /\s/.test(text[at - 1]!) && /[A-Za-z]/.test(char)) {
      const word = /^[A-Za-z][\w-]*/.exec(text.slice(at, at + 80))![0]
      if (!/^\s*=/.test(text.slice(at + word.length, at + word.length + 8)))
        valueless.push(word)
      at += word.length - 1
    } else if (char === '"' || char === "'" || char === "`") {
      const end = text.indexOf(char, at + 1)
      if (end < 0) return undefined
      // `variant="outline"` on the tag itself, not inside one of its expressions.
      const attribute =
        depth === 0 && char === '"'
          ? /\s([A-Za-z][\w-]*)=$/.exec(
              text.slice(Math.max(start, at - 60), at)
            )?.[1]
          : undefined
      if (attribute) attributes[attribute] = text.slice(at + 1, end)
      at = end
    } else if ("{[(".includes(char)) depth++
    else if ("}])".includes(char)) depth--
    else if (char === ">" && depth === 0)
      return { name, end: at, attributes, bare: valueless }
  }
  return undefined
}

/**
 * The element whose opening tag holds `at` (a composition given as its `sx`), with its attributes
 * given as text (`variant="outline"`); nothing when `at` is in no tag.
 */
export function elementAt(
  text: string,
  at: number
): Omit<Tag, "end"> | undefined {
  for (
    let start = text.lastIndexOf("<", at);
    start >= 0;
    start = start ? text.lastIndexOf("<", start - 1) : -1
  ) {
    const tag = tagAt(text, start)
    if (tag && tag.end >= at)
      return { name: tag.name, attributes: tag.attributes, bare: tag.bare }
  }
  return undefined
}

/** The module a file imports `name` from (`import { Button } from "./button"`), as it is written. */
export function importOf(text: string, name: string): string | undefined {
  for (const [, names = "", from] of text.matchAll(
    /import\s+(?!type\s)([^;]*?)\s+from\s*["']([^"']+)["']/g
  )) {
    const named = /\{([^}]*)\}/.exec(names)?.[1] ?? ""
    const locals = [
      ...named.split(","),
      ...names.replace(/\{[^}]*\}/, "").split(","),
    ].map((each) =>
      each
        .trim()
        .split(/\s+as\s+/)
        .at(-1)
    )
    if (locals.includes(name)) return from
  }
  return undefined
}

/** Whether every style or option `narrow` names is one `wide` names (none named is all of them). */
export const covers = (wide?: string[], narrow?: string[]) =>
  !wide || (!!narrow && narrow.every((each) => wide.includes(each)))

/**
 * Of a property's condition sets, those no smaller one holds around: where `hover` is listed,
 * `hover + aria-invalid="true"` only says more of the same place, unless it is set in a style or
 * an option the smaller one is not.
 */
export function outermost(conditions: Counted[]): Counted[] {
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

/** A condition as the page reads it: its words, its key, and the styles and options that set it. */
export const published = (condition: Counted): Condition => ({
  text: condition.text,
  ...(condition.key ? { key: condition.key } : {}),
  ...(condition.styles ? { styles: condition.styles } : {}),
  ...(condition.variants ? { variants: condition.variants } : {}),
})

/** A property's conditions, each set once. */
export type Row = [property: string, conditions: Condition[]]

/** Properties set under the same conditions, one row: a shimmer's dozen are one. */
export function grouped(rows: readonly Row[]): PartConditions["rows"] {
  const byConditions = new Map<string, PartConditions["rows"][number]>()
  for (const [property, conditions] of rows) {
    const key = JSON.stringify(conditions)
    const known = byConditions.get(key)
    if (known) known[0].push(property)
    else byConditions.set(key, [[property], conditions])
  }
  return [...byConditions.values()]
}
