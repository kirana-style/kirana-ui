/**
 * A component's conditional properties on its pages (`style-conditions.ts` reads them from the
 * registry): the "Overriding styles" section the content task adds to each component's page, after
 * its API reference, as `<!-- ::style-conditions guide="…" parts="…" -->`, which docs-ui draws as
 * a table per part under a paragraph on overriding, and the markdown twin as markdown tables. The
 * paragraph is the component's, not the page's text, so search does not find it on every page.
 */
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

/** A condition in words, its code in backticks, and as it is written where that is short. */
export type Condition = {
  text: string
  key?: string | undefined
  /** The styles that set it, where not all of them do. */
  styles?: string[] | undefined
  /** The recipe options that add it (`variant=outline`), where the part's own style does not. */
  variants?: string[] | undefined
}

export type PartConditions = {
  part: string
  /** The conditional properties, those set under the same conditions together. */
  rows: [properties: string[], conditions: Condition[]][]
  /**
   * Other components whose style the part takes on (a Button's), whose own pages list theirs: the
   * rows are what the part adds to them.
   */
  also?: { name: string; title: string }[] | undefined
}

/** By item, then `framework/base`. */
export type StyleConditions = Record<string, Record<string, PartConditions[]>>

/** Every component's tables, read once, in a process of its own (`style-conditions.ts`). */
export function loadStyleConditions(): StyleConditions {
  // The content task runs on Bun, which the stand-in needs: the same program runs the script.
  const run = spawnSync(
    process.execPath,
    [fileURLToPath(new URL("./style-conditions.ts", import.meta.url))],
    {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "inherit"],
    }
  )
  if (run.status !== 0)
    throw new Error("scripts/style-conditions.ts failed: see the output above")
  return JSON.parse(run.stdout) as StyleConditions
}

/** The section's heading, which the design system's pages link to as `#overriding-styles`. */
export const HEADING = "Overriding styles"

/** The page on overriding a component's style, which the section links. */
const GUIDE = "/docs/kirana/writing-a-style#change-one-use"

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

/** `variant=outline`, `variant=ghost`, `size=sm` as "variant outline, ghost and size sm". */
function optionsText(options: readonly string[]) {
  const groups = new Map<string, string[]>()
  for (const option of options) {
    const [group = "", value = ""] = option.split("=")
    groups.set(group, [...(groups.get(group) ?? []), value])
  }
  return [...groups]
    .map(([group, values]) => `${group} ${values.join(", ")}`)
    .join(" and ")
}

const titled = (style: string) => `${style[0]!.toUpperCase()}${style.slice(1)}`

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
  const intro = `Your \`sx\` replaces only the value a part sets without a condition. Under each condition listed below (a state, an attribute, a breakpoint, the colour mode), the part's own value still applies: to change it there too, write yours under the same condition, or drop the part's entries first with \`{ "*": null, base: value }\`. \`kirana-style check\` reports a plain value given to a property a part sets only under conditions. See [Writing a style](${guide}).`
  return `${intro}\n\n${list
    .map(({ part, rows, also }) =>
      [
        `### ${part}`,
        ...(also?.length
          ? [
              "",
              `It takes on ${also.map((other) => `[${other.title}](/docs/components/${other.name}#overriding-styles)'s`).join(", ")} style${rows.length ? " too, whose page lists its conditions. Below, the ones it adds" : ", whose page lists its conditions"}.`,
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
