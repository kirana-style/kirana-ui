/**
 * Whether every heading on a docs page has something under it. A source published once per variant
 * loses its other variants' blocks on the way (`@kirana-docs/core`'s `narrow`: an `::only` block, a variant
 * tab, an embed whose `combinations` leaves the variant out), and a heading written outside them
 * stays behind with nothing to head: an Installation with no command, a Usage with no code. The
 * content task reads each variant's page this way and fails on what it returns.
 */

const FENCE = /^\s*(`{3,}|~{3,})/
const HEADING = /^(#{1,6}) (.+?)\s*$/
/** The first line of a comment that draws nothing: a block's start or end, or a note to the writer. */
const SILENT = /^\s*<!--(?:\s*::(?:start|end):|(?!\s*::))/

/**
 * The headings of `page`, narrowed to its variant, with nothing under them before the next heading
 * of their level or above. A deeper heading is something: it is judged itself.
 */
export function emptySections(page: string): string[] {
  const empty: string[] = []
  let open: { level: number; title: string } | undefined
  let fence: string | undefined
  let silent = false
  const close = (level: number) => {
    if (open && level <= open.level) empty.push(open.title)
    open = undefined
  }
  const body = page.replace(/^---\n[\s\S]*?\n---\n/, "")
  for (const line of body.split("\n")) {
    const mark = FENCE.exec(line)?.[1]
    if (fence) {
      if (mark?.startsWith(fence)) fence = undefined
      continue
    }
    if (silent || SILENT.test(line)) {
      silent = !line.includes("-->")
      continue
    }
    const heading = mark ? null : HEADING.exec(line)
    if (heading) {
      const level = heading[1]!.length
      close(level)
      open = { level, title: heading[2]! }
    } else if (line.trim()) open = undefined
    if (mark) fence = mark
  }
  close(0)
  return empty
}

const INSTALLATION = /^<!--\s*::installation\s/m

/**
 * What `page` misses of its `source`: the headings left with nothing under them, and the install
 * command, when the source has one and its `combinations` leave this variant out (the words around
 * it would keep the section from being empty).
 */
export function missingSections(source: string, page: string): string[] {
  const lost = INSTALLATION.test(source) && !INSTALLATION.test(page)
  const empty = emptySections(page)
  return lost && !empty.includes("Installation")
    ? [...empty, "Installation's command"]
    : empty
}

/** Each variant's empty headings as one message, the variants that share a heading together. */
export function describeEmpty(
  pages: ReadonlyMap<string, readonly string[]>
): string | undefined {
  const variants = new Map<string, string[]>()
  for (const [variant, titles] of pages)
    for (const title of titles)
      variants.set(title, [...(variants.get(title) ?? []), variant])
  if (!variants.size) return undefined
  return [
    "headings with nothing under them (move a heading into the `::only` block it heads, or write what its variants lack):",
    ...[...variants].map(([title, on]) => `  ${title}: ${on.join(", ")}`),
  ].join("\n")
}
