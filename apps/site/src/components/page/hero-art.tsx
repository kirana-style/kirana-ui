/**
 * What a page's hero shows on its field: a small picture of the page's own subject on a pane.
 * Each is drawn from what the page really holds: a block's parts, a chart's marks, the first
 * palette's eleven shades.
 */
import { css } from "@kirana-style/core"

import { pane, tone, PANE, corner } from "@workspace/docs-ui/kit/bloom.ts"
import { fontFamily, space } from "@workspace/registry/core/scales"

import { PALETTES } from "@/lib/scale-colors"

const styles = {
  sheet: css({
    width: "min(100%, 24rem)",
    borderRadius: corner(1),
    overflow: "hidden",
    textAlign: "start",
  }),
  bar: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    paddingInline: space[4],
    paddingBlock: space["2.5"],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: PANE.rim,
    fontSize: "0.8125rem",
    fontWeight: 500,
    color: tone.ink,
  }),
  note: css({
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    fontWeight: 400,
    color: tone.quiet,
  }),
  body: css({ padding: space[4] }),

  // A block, in outline: a sidebar, a row of figures, a chart and a table.
  block: css({
    display: "grid",
    gridTemplateColumns: "4.5rem minmax(0, 1fr)",
    gap: space[3],
    height: "11rem",
  }),
  side: css({ display: "grid", alignContent: "start", gap: space["1.5"] }),
  main: css({
    display: "grid",
    gridTemplateRows: "auto minmax(0, 1fr) auto",
    gap: space[2],
  }),
  row: css({
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: space[2],
  }),
  part: css({
    height: "0.5rem",
    borderRadius: corner(0.25),
    backgroundColor: PANE.inner,
  }),
  partOn: css({ backgroundColor: tone.ink }),
  tile: css({
    height: "2.25rem",
    borderRadius: corner(0.5),
    backgroundColor: PANE.inner,
  }),
  area: css({ borderRadius: corner(0.5), backgroundColor: PANE.inner }),

  // A chart: bars, one of them the series in focus.
  chart: css({
    display: "flex",
    alignItems: "flex-end",
    gap: space[2],
    height: "9rem",
  }),
  column: css({
    flex: 1,
    borderStartStartRadius: corner(0.375),
    borderStartEndRadius: corner(0.375),
    borderEndStartRadius: corner(0.125),
    borderEndEndRadius: corner(0.125),
    backgroundColor: PANE.inner,
  }),
  columnOn: css({ backgroundColor: tone.ink }),
  axis: css({
    display: "flex",
    justifyContent: "space-between",
    marginBlockStart: space[2],
    fontFamily: fontFamily.mono,
    fontSize: "0.625rem",
    color: tone.faint,
  }),

  // A palette: its eleven shades in a row.
  shades: css({
    display: "grid",
    gridTemplateColumns: "repeat(11, minmax(0, 1fr))",
    gap: "3px",
  }),
  shade: css({ height: "4.5rem", borderRadius: corner(0.375) }),
  scale: css({
    display: "flex",
    justifyContent: "space-between",
    marginBlockStart: space[2],
    fontFamily: fontFamily.mono,
    fontSize: "0.625rem",
    color: tone.faint,
  }),
}

const list = {
  rows: css({ display: "grid", margin: 0, padding: 0, listStyleType: "none" }),
  row: css({
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: space[4],
    paddingBlock: space["2.5"],
    borderBlockStartWidth: "1px",
    borderBlockStartStyle: "solid",
    borderBlockStartColor: PANE.rim,
    fontSize: "0.875rem",
    color: tone.ink,
  }),
  first: css({ borderBlockStartWidth: 0, paddingBlockStart: 0 }),
  last: css({ paddingBlockEnd: 0 }),
  what: css({
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    color: tone.quiet,
    textAlign: "end",
  }),
  big: css({
    display: "block",
    fontSize: "3.5rem",
    lineHeight: "1",
    fontWeight: 500,
    letterSpacing: "-0.05em",
    color: tone.ink,
  }),
  small: css({
    display: "block",
    marginBlockStart: space[3],
    fontSize: "0.875rem",
    lineHeight: "1.5",
    color: tone.quiet,
  }),
}

/** A short list on a pane: a name a row, with a word for what it is. */
export function ListArt({
  title,
  note,
  rows,
}: {
  title: string
  note: string
  rows: readonly (readonly [name: string, what: string])[]
}) {
  return (
    <Sheet title={title} note={note}>
      <ul sx={list.rows}>
        {rows.map(([name, what], index) => (
          <li
            key={name}
            sx={[
              list.row,
              index === 0 ? list.first : null,
              index === rows.length - 1 ? list.last : null,
            ]}
          >
            {name}
            <span sx={list.what}>{what}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

/** The licence, as its file reads: its name, and whose copyright. */
export function LicenceArt() {
  return (
    <Sheet title="LICENSE" note="kirana-ui">
      <span sx={list.big}>MIT</span>
      <span sx={list.small}>Copyright the Kirana authors.</span>
    </Sheet>
  )
}

function Sheet({
  title,
  note,
  children,
}: {
  title: string
  note: string
  children: React.ReactNode
}) {
  return (
    <div sx={[pane, styles.sheet]}>
      <div sx={styles.bar}>
        {title}
        <span sx={styles.note}>{note}</span>
      </div>
      <div sx={styles.body}>{children}</div>
    </div>
  )
}

/** A dashboard block, in outline. */
export function BlocksArt() {
  return (
    <Sheet title="dashboard-01" note="ui add dashboard-01">
      <div sx={styles.block}>
        <div sx={styles.side}>
          <span sx={[styles.part, styles.partOn]} />
          <span sx={styles.part} />
          <span sx={styles.part} />
          <span sx={styles.part} />
        </div>
        <div sx={styles.main}>
          <div sx={styles.row}>
            <span sx={styles.tile} />
            <span sx={styles.tile} />
            <span sx={styles.tile} />
          </div>
          <span sx={styles.area} />
          <span sx={styles.part} />
        </div>
      </div>
    </Sheet>
  )
}

/** The heights of the bars, in percent: a drawing, not a measurement. */
const BARS = [38, 62, 46, 84, 58, 72, 50] as const

/** A bar chart, one bar in focus. */
export function ChartsArt() {
  return (
    <Sheet title="Bar chart" note="ui add chart-bar-default">
      <div sx={styles.chart}>
        {BARS.map((height, index) => (
          <span
            key={index}
            sx={[styles.column, index === 3 ? styles.columnOn : null]}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div sx={styles.axis}>
        <span>Mon</span>
        <span>Sun</span>
      </div>
    </Sheet>
  )
}

/** The first palette's eleven shades. */
export function ColorsArt() {
  const palette = PALETTES[0]!
  return (
    <Sheet title={palette.name} note={palette.colors[5]?.token ?? ""}>
      <div sx={styles.shades}>
        {palette.colors.map((color) => (
          <span
            key={color.scale}
            sx={styles.shade}
            style={{ backgroundColor: color.hex }}
          />
        ))}
      </div>
      <div sx={styles.scale}>
        <span>{palette.colors[0]?.scale}</span>
        <span>{palette.colors.at(-1)?.scale}</span>
      </div>
    </Sheet>
  )
}
