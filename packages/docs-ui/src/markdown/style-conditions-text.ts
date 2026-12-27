/**
 * The words of a component's "Overriding styles" (`::style-conditions`), shared by the page's
 * tables (`style-conditions.tsx`) and the markdown twin a site writes from the same data, so the
 * two say the same: the paragraph on overriding, the sentence naming the components a part takes
 * its style from, a recipe's options in words, and the rows the page's style shows.
 */

/** A condition in words, its code in backticks, and as it is written where that is short. */
export type Condition = {
  text: string
  key?: string | undefined
  /** The styles that set it, where not all of them do. */
  styles?: string[] | undefined
  /** The recipe options that add it (`variant=outline`), where the part's own style does not. */
  variants?: string[] | undefined
}

/** A part's table. */
export type PartConditions = {
  part: string
  /** The conditional properties, those set under the same conditions together. */
  rows: [properties: string[], conditions: Condition[]][]
  /**
   * Other components whose style the part takes on (a Button's, which it composes or draws with its
   * caller's `sx`), whose own pages list theirs: the rows are what the part adds to them.
   */
  also?: { name: string; title: string }[] | undefined
}

/** What a plain value in `sx` does to a part's conditional entries, and what to write instead. */
export const INTRO =
  "Your `sx` replaces only the value a part sets without a condition. Under each condition listed below (a state, an attribute, a breakpoint, the colour mode), the part's own value still applies: to change it there too, write yours under the same condition, or drop the part's entries first with `{ \"*\": null, base: value }`. `kirana-style check` reports a plain value given to a property a part sets only under conditions."

/**
 * The end of the sentence naming the components a part takes on (`It takes on Button's` …): with
 * rows of its own, the table lists what it adds to theirs.
 */
export const alsoEnding = (hasRows: boolean) =>
  hasRows
    ? " style too, whose page lists its conditions. Below, the ones it adds."
    : " style, whose page lists its conditions."

/** `variant=outline`, `variant=ghost`, `size=sm` as "variant outline, ghost and size sm". */
export function optionsText(options: readonly string[]) {
  const groups = new Map<string, string[]>()
  for (const option of options) {
    const [group = "", value = ""] = option.split("=")
    groups.set(group, [...(groups.get(group) ?? []), value])
  }
  return [...groups]
    .map(([group, values]) => `${group} ${values.join(", ")}`)
    .join(" and ")
}

/** A style's name as a title: `nova` is Nova. */
export const titled = (style: string) =>
  `${style[0]!.toUpperCase()}${style.slice(1)}`

/** The directive's `parts`, URI-encoded JSON; nothing when it does not read as such. */
export function readParts(parts: string): PartConditions[] | undefined {
  try {
    return JSON.parse(decodeURIComponent(parts)) as PartConditions[]
  } catch {
    return undefined
  }
}

/**
 * The tables in one style: a condition another style sets is not in that project's module, so it
 * is left out, and a part left with no row and no component to name is left out too.
 */
export function inStyle(
  parts: readonly PartConditions[],
  style: string
): PartConditions[] {
  return parts
    .map((part) => ({
      ...part,
      rows: part.rows
        .map(
          ([properties, conditions]) =>
            [
              properties,
              conditions.filter(
                (condition) =>
                  !condition.styles || condition.styles.includes(style)
              ),
            ] as PartConditions["rows"][number]
        )
        .filter(([, conditions]) => conditions.length),
    }))
    .filter((part) => part.rows.length || part.also?.length)
}
