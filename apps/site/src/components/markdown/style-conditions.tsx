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
 * of the page's style (`ComponentDocsConfig.codeStyle`, the design's), which the caption names. `variants`
 * are the recipe options that set it (`variant=outline`). `also` names other components whose style
 * the part takes on (one whose style it composes, or one it draws with its caller's `sx`, as a
 * toast's action is a Button), whose own pages list theirs. The words are
 * `lib/style-conditions-text.ts`'s, which the site's markdown twin writes too.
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

import { accent } from "@/design/accent"
import { useComponentDocs } from "@kirana-docs/react/components"
import { useDocs } from "@kirana-docs/react/provider"
import {
  alpha,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  radius,
  spacing,
  theme,
} from "@/design/tokens"
import {
  INTRO,
  alsoEnding,
  inStyle,
  optionsText,
  readParts,
  titled,
} from "@/lib/style-conditions-text"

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

export function StyleConditions({
  guide,
  parts = "",
}: {
  guide?: string
  parts?: string
}) {
  const { Link, pages } = useDocs()
  const { codeStyle } = useComponentDocs()
  const guideTitle = guide
    ? pages.find((page) => page.href === guide.split("#")[0])?.title
    : undefined
  const style = codeStyle ?? DEFAULT_STYLE
  const list = readParts(parts)
  if (!list) return null
  // The page's style alone: a condition another style sets is not in this project's module.
  const shown = inStyle(list, style)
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
              {alsoEnding(rows.length > 0)}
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
