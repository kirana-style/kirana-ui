/**
 * What the registry's own parts say, for the docs' samples and tables (`framework-code.ts`): the
 * element and the attribute an Angular part is written as, and the name of an event on Vue and
 * Angular. Read from the markup a project installs (`registry/bases/<framework>-<base>`) and, where
 * a part hands its events on from Kirana Primitives, from the adapter's reference (`llms.txt`).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type { Parts } from "./framework-code.ts"

const BASES = fileURLToPath(
  new URL("../../../../registry/bases/", import.meta.url)
)

/** Every file of a folder that ends so, its text; nothing when the folder is not there. */
function texts(folder: string, extension: string): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(extension))
    .map((file) => readFileSync(join(folder, file), "utf8"))
}

const memo = <T>(read: (key: string) => T) => {
  const known = new Map<string, T>()
  return (key: string) => {
    if (!known.has(key)) known.set(key, read(key))
    return known.get(key)!
  }
}

/** Each Angular part's selector, by its class: `ItemMedia` is `[kuiItemMedia]`. */
const selectors = memo((bases) => {
  const found = new Map<string, string>()
  for (const text of texts(join(BASES, bases, "ui"), ".ts"))
    for (const [, selector, name] of text.matchAll(
      /selector:\s*"([^"]+)"[\s\S]*?\n(?:export )?class (\w+)/g
    ))
      found.set(name!, selector!)
  return found
})

/** The element each attribute stands on in a base's examples and blocks, the most used first. */
const elements = memo((bases) => {
  const counts = new Map<string, Map<string, number>>()
  for (const folder of ["examples", "blocks"])
    for (const text of texts(join(BASES, bases, folder), ".ts"))
      for (const [, element, attributes] of text.matchAll(
        /<([\w-]+)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>/g
      ))
        for (const [, name] of attributes!.matchAll(/\s(kui[A-Z]\w+)/g)) {
          const own = counts.get(name!) ?? new Map<string, number>()
          own.set(element!, (own.get(element!) ?? 0) + 1)
          counts.set(name!, own)
        }
  return new Map(
    [...counts].map(([name, own]) => [
      name,
      [...own].sort((a, b) => b[1] - a[1])[0]![0],
    ])
  )
})

/** Parts no example writes, by the element their React twin draws. */
const UNWRITTEN: Record<string, string> = {
  kuiSidebarGroupAction: "button",
  kuiSidebarMenuSkeleton: "div",
  kuiPasswordInputRoot: "div",
  kuiPasswordInputToggle: "div",
}

/** Lucide's package for a framework, as the CLI installs it: Solid 2's is the scoped one. */
const ICONS = (bases: string) =>
  bases === "solid-ark"
    ? "lucide-solid"
    : bases.startsWith("react-")
      ? "lucide-react"
      : `@lucide/${bases.split("-")[0]}`

/** The adapter's reference for a component: `### TagsInput`, to the next component's. */
const reference = memo((item) => {
  const require = createRequire(import.meta.url)
  const text = readFileSync(
    join(dirname(require.resolve("@kirana-ui/vue/package.json")), "llms.txt"),
    "utf8"
  )
  const name = item.replace(/(^|-)(\w)/g, (_, __, letter: string) =>
    letter.toUpperCase()
  )
  return text.split(`\n### ${name}\n`)[1]?.split("\n### ")[0] ?? ""
})

/** An output whose name is not its event's: `onCopy` is `(copied)`. */
const OUTPUTS: Record<string, string> = { copy: "copied", error: "copyError" }

const lower = (prop: string) => prop[2]!.toLowerCase() + prop.slice(3)
const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

function angularEvent(bases: string, item: string, prop: string) {
  const file = join(BASES, bases, "ui", `${item}.ts`)
  if (!existsSync(file)) return undefined
  const text = readFileSync(file, "utf8")
  const outputs = new Set<string>()
  for (const [, list] of text.matchAll(/outputs:\s*\[([\s\S]*?)\]/g))
    for (const [, name] of list!.matchAll(/"([^"]+)"/g))
      outputs.add(name!.split(":").at(-1)!.trim())
  for (const [, name] of text.matchAll(/readonly (\w+) = output[<(]/g))
    outputs.add(name!)
  const name = lower(prop)
  // The one told with its details (`valueChanged`) before the value's own (`valueChange`).
  const own = [`${name}d`, `${name}ed`, OUTPUTS[name] ?? name, name].find(
    (each) => outputs.has(each)
  )
  return own && `(${own})`
}

function vueEvent(bases: string, item: string, prop: string) {
  const own = texts(join(BASES, bases, "ui", item), ".vue").join("\n")
  const name = lower(prop)
  const emits = [...own.matchAll(/defineEmits<\{([\s\S]*?)\}>/g)]
    .map(([, list]) => list)
    .join("\n")
  if (new RegExp(`^\\s*${name}:|[{;]\\s*${name}:`, "m").test(`{${emits}`))
    return `@${kebab(name)}`
  const update = `update:${name.replace(/Change$/, "")}`
  if (emits.includes(`"${update}"`)) return `@${update}`
  if (bases === "vue-kirana" && reference(item).includes(`\`@${kebab(name)}:`))
    return `@${kebab(name)}`
  return undefined
}

/** The parts of a page (`rating`) on one variant (`vue/kirana`). */
export function partsOf(variant: string, item: string): Parts {
  const bases = variant.replace("/", "-")
  return {
    icons: ICONS(bases),
    gives: (value) =>
      bases.startsWith("vue-")
        ? texts(join(BASES, bases, "ui", item), ".vue").some((text) =>
            new RegExp(`<slot\\s[^>]*:${value}=`).test(text)
          )
        : texts(join(BASES, bases, "ui"), `${item}.ts`).some((text) =>
            text.includes("ngTemplateContextGuard")
          ),
    angular: (part) => {
      const selector = selectors(bases).get(part)
      if (!selector) return undefined
      const [, element, attribute] =
        /^([\w-]*)(?:\[(\w+)\])?$/.exec(selector) ?? []
      const own =
        element ||
        elements(bases).get(attribute!) ||
        elements("angular-kirana").get(attribute!) ||
        elements("angular-ng").get(attribute!) ||
        UNWRITTEN[attribute!]
      if (!own)
        throw new Error(
          `no example says which element ${selector} stands on (\`UNWRITTEN\` in registry-parts.ts)`
        )
      return { element: own, attribute }
    },
    event: (prop) =>
      bases.startsWith("angular-")
        ? angularEvent(bases, item, prop)
        : bases.startsWith("vue-")
          ? vueEvent(bases, item, prop)
          : undefined,
  }
}
