/**
 * A chapter's heading, as the Kirana site's `chapter.tsx`: a label row (the chapter's number in
 * the primary colour, its name in small mono capitals, a hairline to the edge), the title in
 * Kirana's display face at its regular weight, and a lede.
 */
import { css } from "@kirana-style/core"

import { field, corner } from "@workspace/docs-ui/kit/bloom.ts"

import { DISPLAY, SERIF } from "@/components/kirana-type"
import { breakpoint, fontFamily, space } from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"

const styles = {
  // From `lg`, two columns: the chapter's name in the margin, its title and lede beside it.
  head: css({
    display: "grid",
    alignItems: "start",
    columnGap: space[8],
    rowGap: space[4],
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.lg]: "13rem minmax(0, 1fr)",
    },
  }),
  body: css({ display: "grid", gap: space[4], minWidth: 0 }),
  labelRow: css({
    display: "flex",
    alignItems: "center",
    gap: space["2.5"],
    minWidth: 0,
    paddingBlockStart: { [breakpoint.lg]: "0.875rem" },
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    lineHeight: "1.45",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  }),
  // The mark beside a chapter's name: a small field of colour.
  bud: css({ width: "0.75rem", height: "0.75rem", borderRadius: corner(0.25) }),
  number: css({ color: theme.mutedForeground }),
  name: css({ color: theme.foreground, whiteSpace: "nowrap" }),
  title: css({
    margin: 0,
    maxWidth: "46rem",
    fontFamily: SERIF,
    fontSize: DISPLAY.title.fontSize,
    lineHeight: DISPLAY.title.lineHeight,
    letterSpacing: DISPLAY.title.letterSpacing,
    fontWeight: 500,
    color: theme.foreground,
    textWrap: "balance",
  }),
  lede: css({
    margin: 0,
    maxWidth: "40rem",
    fontSize: DISPLAY.lede.fontSize,
    lineHeight: DISPLAY.lede.lineHeight,
    color: theme.mutedForeground,
    textWrap: "pretty",
  }),
}

export function Chapter({
  number,
  label,
  title,
  lede,
}: {
  number?: string | undefined
  label?: React.ReactNode
  title: React.ReactNode
  lede?: React.ReactNode
}) {
  return (
    <div sx={styles.head}>
      {label ? (
        <div sx={styles.labelRow}>
          <span sx={[field.base, field.dawn, styles.bud]} aria-hidden="true" />
          {number ? <span sx={styles.number}>{number}</span> : null}
          <span sx={styles.name}>{label}</span>
        </div>
      ) : (
        <span />
      )}
      <div sx={styles.body}>
        <h2 sx={styles.title}>{title}</h2>
        {lede ? <p sx={styles.lede}>{lede}</p> : null}
      </div>
    </div>
  )
}
