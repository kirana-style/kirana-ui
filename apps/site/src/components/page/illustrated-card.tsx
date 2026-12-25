/**
 * The site's picture card, as the Kirana site's `picture-card.tsx`: a quiet tile holding a picture
 * (a drawing from the illustration kit on a field of its own, inset in the tile so the two curves
 * stay concentric) and its caption: a number, a title with a quiet mono note at its end, a line of
 * text, and pill links onward. The piece comes forward a little while its card is hovered. With
 * `row`, for cards that stand three in a row on a wide screen, the picture sits beside the words
 * between `md` and `xl`, where a third of the page is too narrow for it and the whole width too
 * wide; three in a row, the pictures share a height and the captions a line.
 */
import { css } from "@kirana-style/core"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { DocsLink } from "@/components/docs-link"
import type { Colourway } from "@workspace/docs-ui/kit/bloom.ts"

import { Stage } from "@/components/scenery/kit"
import {
  breakpoint,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  space,
} from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"
import { Icon } from "@workspace/shell/icon"
import { hue } from "./hue"
import { corner, pill, tone } from "@workspace/docs-ui/kit/bloom.ts"

const REDUCED = "@media (prefers-reduced-motion: reduce)"
const COARSE = "@media (pointer: coarse)"
const mix = (color: string, percent: number) =>
  `color-mix(in oklab, ${color} ${percent}%, transparent)`

/** The gap between a card's edge and its picture. */
const INSET = space[2]

const styles = {
  card: css({
    display: "grid",
    gridTemplateRows: "auto 1fr",
    overflow: "hidden",
    padding: INSET,
    borderRadius: corner(1.375),
    backgroundColor: tone.mist,
  }),
  // Three in a row from `xl`, each taking its two rows from the row it stands in; from `md` up to
  // it, the picture beside the words.
  row: css({
    gridRow: { [breakpoint.xl]: "span 2" },
    rowGap: 0,
    gridTemplateRows: {
      base: "auto 1fr",
      [breakpoint.md]: "none",
      [breakpoint.xl]: "subgrid",
    },
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.md]: "minmax(0, 1.15fr) minmax(0, 1fr)",
      [breakpoint.xl]: "minmax(0, 1fr)",
    },
  }),
  rowBody: css({
    alignContent: { [breakpoint.md]: "center", [breakpoint.xl]: "start" },
  }),
  picture: css({
    display: "grid",
    overflow: "hidden",
    minWidth: 0,
    minHeight: { base: "17rem", [breakpoint.xl]: "20rem" },
    borderRadius: corner(1),
  }),
  rise: css({
    display: "grid",
    justifyItems: "center",
    width: "100%",
    minWidth: 0,
    translate: { base: "0 0", ":is([data-card]:hover *)": "0 -6px" },
    transitionProperty: "translate",
    transitionDuration: { base: "420ms", [REDUCED]: "0s" },
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  }),
  body: css({
    display: "grid",
    alignContent: "start",
    gap: space[2],
    paddingInline: space[4],
    paddingBlockStart: space[5],
    paddingBlockEnd: space[4],
  }),
  head: css({ display: "flex", alignItems: "baseline", gap: space[3] }),
  number: css({
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    color: tone.faint,
  }),
  title: css({
    margin: 0,
    fontSize: "1.1875rem",
    lineHeight: "1.35",
    fontWeight: fontWeight.medium,
    letterSpacing: "-0.02em",
    color: tone.ink,
  }),
  note: css({
    marginInlineStart: "auto",
    whiteSpace: "nowrap",
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    color: tone.quiet,
  }),
  text: css({
    margin: 0,
    fontSize: "0.9375rem",
    lineHeight: "1.6",
    color: tone.quiet,
    textWrap: "pretty",
  }),
  links: css({
    display: "flex",
    flexWrap: "wrap",
    gap: space["1.5"],
    marginBlockStart: space[2],
    padding: 0,
    listStyleType: "none",
  }),
  pill: css({
    display: "inline-flex",
    alignItems: "center",
    gap: space[1],
    height: space[7],
    // A finger's height on a touch screen.
    minHeight: { [COARSE]: "2.75rem" },
    paddingInline: space["2.5"],
    borderRadius: pill,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.border, ":hover": mix(hue.base, 40) },
    backgroundColor: { base: theme.background, ":hover": mix(hue.base, 8) },
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    fontWeight: fontWeight.medium,
    color: { base: theme.foreground, ":hover": hue.base },
    textDecorationLine: "none",
    whiteSpace: "nowrap",
    transitionProperty: "border-color, background-color, color",
    transitionDuration: "150ms",
  }),
}

export type CardLink = { title: string; href: string }

export function IllustratedCard({
  way,
  art,
  number,
  title,
  note,
  text,
  links,
  row,
}: {
  /** The colourway of the field the scene stands on. */
  way?: Colourway | undefined
  /** The scene, on a pane in front of the field. */
  art: React.ReactNode
  /** Its place in the row: "01". */
  number?: string | undefined
  title: React.ReactNode
  /** A quiet mono note at the title's end: a count, a status. */
  note?: React.ReactNode
  text: React.ReactNode
  links?: readonly CardLink[]
  /** One of three in a row on a wide screen: its picture goes beside its words on a tablet. */
  row?: boolean
}) {
  return (
    <section data-card="" sx={[styles.card, row && styles.row]}>
      <div sx={styles.picture}>
        <Stage way={way}>
          <div sx={styles.rise}>{art}</div>
        </Stage>
      </div>
      <div sx={[styles.body, row && styles.rowBody]}>
        <div sx={styles.head}>
          {number ? <span sx={styles.number}>{number}</span> : null}
          <h3 sx={styles.title}>{title}</h3>
          {note ? <span sx={styles.note}>{note}</span> : null}
        </div>
        <p sx={styles.text}>{text}</p>
        {links ? (
          <ul sx={styles.links}>
            {links.map((link) => (
              <li key={link.href}>
                <DocsLink href={link.href} sx={styles.pill}>
                  {link.title}
                  <Icon icon={ArrowRight01Icon} size="0.75rem" />
                </DocsLink>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
