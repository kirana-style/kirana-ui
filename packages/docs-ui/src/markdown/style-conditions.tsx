/**
 * `<!-- ::style-conditions guide="…" parts="…" -->`: a component's conditional properties, a table
 * per part, under a paragraph on overriding that links `guide` (a docs page, named by its title).
 * Each row is properties the part's own style sets under a condition (a state, an attribute, a
 * breakpoint, the colour mode, where it sits), and the conditions in words, each with the key it
 * is written as where that is short, so an override can be written under the same one. The
 * paragraph is drawn here rather than written in the page, so search does not find it on every
 * component's page.
 *
 * `parts` is a JSON list, URI-encoded so it can be an attribute: `{ part, rows, also? }`, each row
 * `[properties, conditions]`, a condition `{ text, key?, styles?, variants? }` whose `text` sets its
 * code in backticks. A condition with `styles` is set in those styles alone: the table shows those
 * of the page's style (`DocsConfig.codeStyle`, the design's), which the caption names. `variants`
 * are the recipe options that set it (`variant=outline`). `also` names other components whose style
 * the part takes on, whose own pages list theirs.
 */
import { css } from "@kirana-style/core"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/registry/bases/react-base/ui/table"

import { accent } from "../accent.ts"
import { useDocs } from "../provider.tsx"
import {
  alpha,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  radius,
  spacing,
  theme,
} from "../tokens.ts"

type Condition = {
  text: string
  key?: string
  styles?: string[]
  variants?: string[]
}

type Part = {
  part: string
  rows: [properties: string[], conditions: Condition[]][]
  also?: { name: string; title: string }[]
}

/** What a plain value in `sx` does to a part's conditional entries, and what to write instead. */
const INTRO =
  "Your `sx` replaces only the value a part sets without a condition. Under each condition listed below (a state, an attribute, a breakpoint, the colour mode), the part's own value still applies: to change it there too, write yours under the same condition, or drop the part's entries first with `{ \"*\": null, base: value }`. `kirana-style check` reports a plain value given to a property a part sets only under conditions."

/** The style a page is drawn in while the reader has chosen none. */
const DEFAULT_STYLE = "nova"

const styles = {
  root: css({ marginBlockEnd: spacing[6] }),
  // As the page's paragraphs.
  intro: css({
    marginBlockEnd: spacing[4],
    fontSize: fontSize.base,
    lineHeight: "1.75",
    color: theme.foreground,
  }),
  caption: css({
    marginBlockEnd: spacing[4],
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  part: css({ marginBlockStart: spacing[6] }),
  heading: css({
    marginBlockEnd: spacing[2],
    fontFamily: fontFamily.mono,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.medium,
    color: theme.foreground,
  }),
  also: css({
    marginBlockEnd: spacing[2],
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  // The markdown tables' cells: a sentence wraps in its cell, at the top of the row.
  cell: css({
    whiteSpace: "normal",
    verticalAlign: "top",
    paddingBlock: spacing["2.5"],
    lineHeight: "1.6",
    overflowWrap: "break-word",
  }),
  // The property column: as narrow as its names allow.
  properties: css({ width: "34%" }),
  names: css({ display: "flex", flexWrap: "wrap", gap: spacing[1] }),
  // A property's name never breaks: on a phone the table scrolls sideways instead.
  name: css({ whiteSpace: "nowrap" }),
  conditions: css({
    display: "flex",
    flexDirection: "column",
    gap: spacing[1],
  }),
  // A condition's key and the options that set it, after its words.
  detail: css({
    marginInlineStart: spacing["1.5"],
    color: theme.mutedForeground,
    fontSize: fontSize.xs,
  }),
  // As the page's inline code.
  code: css({
    borderRadius: radius.sm,
    backgroundColor: alpha.muted50,
    paddingInline: spacing[1],
    paddingBlock: "0.125rem",
    fontFamily: fontFamily.mono,
    fontSize: "0.875em",
    color: theme.foreground,
    overflowWrap: "anywhere",
  }),
  link: css({
    fontWeight: fontWeight.medium,
    color: { base: theme.foreground, ":hover": accent.base },
    textDecorationLine: "underline",
    textDecorationThickness: "1px",
    textUnderlineOffset: "4px",
    textDecorationColor: { base: theme.border, ":hover": accent.base },
    transitionProperty: "color, text-decoration-color",
    transitionDuration: "150ms",
  }),
}

/** Text whose code is in backticks, the code drawn as code. */
function Prose({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((piece, at) =>
        at % 2 ? (
          <code key={at} sx={styles.code}>
            {piece}
          </code>
        ) : (
          piece
        )
      )}
    </>
  )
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

export function StyleConditions({
  guide,
  parts = "",
}: {
  guide?: string
  parts?: string
}) {
  const { Link, codeStyle, pages } = useDocs()
  const guideTitle = guide
    ? pages.find((page) => page.href === guide.split("#")[0])?.title
    : undefined
  const style = codeStyle ?? DEFAULT_STYLE
  let list: Part[] = []
  try {
    list = JSON.parse(decodeURIComponent(parts)) as Part[]
  } catch {
    return null
  }
  // The page's style alone: a condition another style sets is not in this project's module.
  const shown = list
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
            ] as Part["rows"][number]
        )
        .filter(([, conditions]) => conditions.length),
    }))
    .filter((part) => part.rows.length || part.also?.length)
  return (
    <div sx={styles.root} data-slot="style-conditions">
      <p sx={styles.intro}>
        <Prose text={INTRO} />
        {guide ? (
          <>
            {" See "}
            <Link href={guide} sx={styles.link}>
              {guideTitle ?? "the guide"}
            </Link>
            .
          </>
        ) : null}
      </p>
      <p sx={styles.caption}>
        {shown.length
          ? `Listed for ${titled(style)}, the style this page is drawn in.`
          : `In ${titled(style)}, the style this page is drawn in, no part sets a property under a condition.`}
      </p>
      {shown.map(({ part, rows, also }) => (
        <section key={part} sx={styles.part}>
          <h3 sx={styles.heading}>{part}</h3>
          {also?.length ? (
            <p sx={styles.also}>
              {"It takes on "}
              {also.map((other, at) => (
                <span key={other.name}>
                  {at ? ", " : ""}
                  <Link
                    href={`/docs/components/${other.name}#overriding-styles`}
                    sx={styles.link}
                  >
                    {other.title}
                  </Link>
                  {"'s"}
                </span>
              ))}
              {rows.length
                ? " style too, whose page lists its conditions. Below, the ones it adds."
                : " style, whose page lists its conditions."}
            </p>
          ) : null}
          {rows.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead sx={[styles.cell, styles.properties]}>
                    Property
                  </TableHead>
                  <TableHead sx={styles.cell}>Set under</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(([properties, conditions]) => (
                  <TableRow key={properties.join()}>
                    <TableCell sx={styles.cell}>
                      <span sx={styles.names}>
                        {properties.map((property) => (
                          <code key={property} sx={[styles.code, styles.name]}>
                            {property}
                          </code>
                        ))}
                      </span>
                    </TableCell>
                    <TableCell sx={styles.cell}>
                      <span sx={styles.conditions}>
                        {conditions.map((condition) => (
                          <span key={condition.text}>
                            <Prose text={condition.text} />
                            {condition.key ? (
                              <code sx={[styles.code, styles.detail]}>
                                {condition.key}
                              </code>
                            ) : null}
                            {condition.variants?.length ? (
                              <span sx={styles.detail}>
                                {optionsText(condition.variants)}
                              </span>
                            ) : null}
                          </span>
                        ))}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
        </section>
      ))}
    </div>
  )
}
