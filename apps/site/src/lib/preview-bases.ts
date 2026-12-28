/**
 * Whether a docs page's previews list every base that has their example. A source published once
 * per variant (`variants` in its frontmatter) drops an embed from a variant's page when the
 * embed's `combinations` leaves that variant out (`@kirana-docs/core`'s `narrow`), so a list that falls
 * behind the registry hides the preview on whole pages. The content task runs this on every
 * variant source and fails on what it returns.
 *
 * The rule, for each `::preview` listing two or more combinations (one is a deliberate pin): every
 * variant of the page that has the example, is inside the preview's enclosing `::start:only` block
 * or variant tab (if any) and has no whole-page override must be in the list, unless the embed
 * names it in `except="…"`, which says the omission is deliberate (its reason is a note on the
 * line above). An `except` naming a variant the rule would not ask for is stale and fails too.
 */

/** The embed lines `narrow` reads, and its `::only` blocks and tab groups, as it matches them. */
const PREVIEW = /^<!--\s*::preview((?:\s+[\w-]+="[^"]*")*)\s*-->\s*$/gm
const ONLY =
  /<!--\s*::start:only\s+([^>]*?)\s*-->([\s\S]*?)<!--\s*::end:only\s*-->\n?/g
const TABS = /<!--\s*::start:tabs\s*-->([\s\S]*?)<!--\s*::end:tabs\s*-->\n?/g

const ids = (list: string) =>
  list
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)

const attribute = (attributes: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(attributes)?.[1]

/** A part of the source that only some variants keep, by its offsets. */
type Scope = { start: number; end: number; variants: string[] }

/** The `::only` blocks and variant tab sections, as `narrow` keeps them. */
function scopes(source: string, labels: ReadonlyMap<string, string>) {
  const out: Scope[] = []
  for (const match of source.matchAll(ONLY))
    out.push({
      start: match.index,
      end: match.index + match[0].length,
      variants: ids(match[1]!),
    })
  for (const match of source.matchAll(TABS)) {
    const body = match[1]!
    const bodyStart = match.index + match[0].indexOf(body)
    const headings = [...body.matchAll(/^### (.+)$/gm)]
    const named = headings.map((heading) =>
      heading[1]!.split(",").map((label) => labels.get(label.trim()))
    )
    // A tab group narrows only when every heading is a variant's label.
    if (!headings.length || named.some((list) => list.includes(undefined)))
      continue
    headings.forEach((heading, index) => {
      out.push({
        start: bodyStart + heading.index,
        end: bodyStart + (headings[index + 1]?.index ?? body.length),
        variants: named[index] as string[],
      })
    })
  }
  return out
}

export type PreviewGap = {
  item: string
  /** The embed's line in the source, from 1. */
  line: number
  /** Variants that have the example but are not listed, nor excepted. */
  missing: string[]
  /** Variants `except` names that the rule would not ask for. */
  stale: string[]
}

export function previewGaps(
  source: string,
  {
    variants,
    labels,
    hasExample,
    overridden,
  }: {
    /** The page's variants, from its frontmatter. */
    variants: readonly string[]
    /** Each variant's tab label to its id, for tab groups headed by them. */
    labels: ReadonlyMap<string, string>
    hasExample: (item: string, variant: string) => boolean
    /** Whether the variant's page is an override, which replaces the source whole. */
    overridden: (variant: string) => boolean
  }
): PreviewGap[] {
  const blocks = scopes(source, labels)
  const gaps: PreviewGap[] = []
  for (const match of source.matchAll(PREVIEW)) {
    const attributes = match[1]!
    const item = attribute(attributes, "item")
    const listed = ids(attribute(attributes, "combinations") ?? "")
    if (!item || listed.length < 2) continue
    const except = ids(attribute(attributes, "except") ?? "")
    const enclosing = blocks.filter(
      (scope) => scope.start <= match.index && match.index < scope.end
    )
    const expected = variants.filter(
      (variant) =>
        !overridden(variant) &&
        enclosing.every((scope) => scope.variants.includes(variant)) &&
        hasExample(item, variant)
    )
    const missing = expected.filter(
      (variant) => !listed.includes(variant) && !except.includes(variant)
    )
    const stale = except.filter(
      (variant) => !expected.includes(variant) || listed.includes(variant)
    )
    if (missing.length || stale.length)
      gaps.push({
        item,
        line: source.slice(0, match.index).split("\n").length,
        missing,
        stale,
      })
  }
  return gaps
}

/** The gaps as one message, each naming its line, item and variants. */
export function describeGaps(gaps: readonly PreviewGap[]): string | undefined {
  if (!gaps.length) return undefined
  return [
    "previews leave out variants that have their example (list them in `combinations`, or name them in `except` with the reason in a note above):",
    ...gaps.map(({ item, line, missing, stale }) =>
      [
        `  line ${line}, ${item}:`,
        missing.length ? ` missing ${missing.join(", ")}` : "",
        missing.length && stale.length ? ";" : "",
        stale.length
          ? ` \`except\` names ${stale.join(", ")}, which it need not`
          : "",
      ].join("")
    ),
  ].join("\n")
}
