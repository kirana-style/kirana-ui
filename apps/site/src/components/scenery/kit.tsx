/**
 * The site's drawings, in the Kirana site's own pieces: a field of colour (`Stage`), and on it a
 * pane with a rim of glass (`Piece`) holding what the drawing is about. A piece has a bar (its name
 * and a quiet note) or the command it answers on a strip, then rows on the pane's inner fill, the
 * one something is happening to raised (`PieceRow`), each with a small value at its end (`Chip`),
 * and a last line that counts (`Tally`). `useTurn` moves the raised row on.
 *
 * Corners come from the design's radius (`corner`) and type from its font, so a drawing follows
 * the customizer as the page round it does.
 */
import { useEffect, useState } from "react"
import { css } from "@kirana-style/core"

import {
  field,
  PANE,
  corner,
  pane,
  tone,
} from "@workspace/docs-ui/kit/bloom.ts"
import type { Colourway } from "@workspace/docs-ui/kit/bloom.ts"
import { breakpoint, fontFamily, space } from "@workspace/registry/core/scales"
import { font } from "@workspace/registry/core/tokens"
import type { Sx } from "@workspace/registry/lib/sx"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

const styles = {
  stage: css({
    display: "grid",
    placeItems: "center",
    width: "100%",
    height: "100%",
    padding: { base: space[5], [breakpoint.lg]: space[6] },
  }),
  piece: css({
    width: "100%",
    maxWidth: "21rem",
    overflow: "hidden",
    borderRadius: corner(1),
    fontFamily: font.sans,
    textAlign: "start",
  }),
  bar: css({
    display: "flex",
    alignItems: "center",
    gap: space["2.5"],
    height: "2.5rem",
    paddingInline: space["3.5"],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: PANE.rim,
    fontSize: "0.75rem",
    whiteSpace: "nowrap",
  }),
  barName: css({ fontWeight: 500, color: tone.ink }),
  barNote: css({ marginInlineStart: "auto", color: tone.quiet }),
  // The command a piece answers, on a strip of its own.
  ran: css({
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    alignItems: "baseline",
    gap: space[2],
    paddingInline: space[4],
    paddingBlock: space[3],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: PANE.rim,
    backgroundColor: PANE.inner,
    fontFamily: fontFamily.mono,
    fontSize: "0.75rem",
    lineHeight: "1.5",
    color: tone.ink,
  }),
  prompt: css({ color: tone.faint, userSelect: "none" }),
  ranText: css({ minWidth: 0, overflowWrap: "anywhere" }),
  rows: css({ display: "grid", gap: space["1.5"], padding: space["2.5"] }),
  row: css({
    display: "flex",
    alignItems: "center",
    gap: space["1.5"],
    height: "2.25rem",
    paddingInlineStart: space["2.5"],
    paddingInlineEnd: space["1.5"],
    borderRadius: corner(0.625),
    backgroundColor: PANE.inner,
    fontSize: "0.75rem",
    color: tone.quiet,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, color, box-shadow",
    transitionDuration: { base: "220ms", [REDUCED]: "0s" },
  }),
  rowOn: css({
    backgroundColor: tone.paper,
    boxShadow: `0 0 0 1px ${PANE.rim}, 0 6px 14px -8px ${PANE.fall}`,
    color: tone.ink,
  }),
  chip: css({
    paddingInline: space[2],
    paddingBlock: "0.125rem",
    borderRadius: corner(0.375),
    backgroundColor: tone.paper,
    boxShadow: `inset 0 0 0 1px ${PANE.rim}`,
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    color: tone.ink,
    transitionProperty: "background-color, color, box-shadow",
    transitionDuration: { base: "220ms", [REDUCED]: "0s" },
  }),
  chipOn: css({
    backgroundColor: tone.ink,
    boxShadow: "none",
    color: tone.onInk,
  }),
  end: css({ marginInlineStart: "auto" }),
  tally: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    height: "2.5rem",
    paddingInline: space[4],
    borderBlockStartWidth: "1px",
    borderBlockStartStyle: "solid",
    borderBlockStartColor: PANE.rim,
    fontSize: "0.75rem",
    color: tone.quiet,
    whiteSpace: "nowrap",
  }),
  tallied: css({ fontWeight: 500, color: tone.ink }),
}

/** The field a drawing stands on. */
export function Stage({
  way = "dawn",
  sx,
  children,
}: {
  /** The field's colourway. */
  way?: Colourway | undefined
  sx?: Sx | undefined
  children: React.ReactNode
}) {
  return (
    <div sx={[field.base, field[way], styles.stage, sx]} aria-hidden="true">
      {children}
    </div>
  )
}

/** A pane, headed by its `name` and a quiet `note`, or by the `command` it answers. */
export function Piece({
  name,
  note,
  command,
  children,
}: {
  name?: string
  note?: string
  command?: string
  children: React.ReactNode
}) {
  return (
    <div sx={[pane, styles.piece]}>
      {command ? (
        <div sx={styles.ran}>
          <span sx={styles.prompt}>$</span>
          <span sx={styles.ranText}>{command}</span>
        </div>
      ) : (
        <div sx={styles.bar}>
          <span sx={styles.barName}>{name}</span>
          <span sx={styles.barNote}>{note}</span>
        </div>
      )}
      {children}
    </div>
  )
}

/** The rows of a piece. */
export function PieceRows({ children }: { children: React.ReactNode }) {
  return <div sx={styles.rows}>{children}</div>
}

/** A name, and its value at the row's end. `on`, it is the one something is happening to. */
export function PieceRow({
  on,
  name,
  value,
}: {
  on?: boolean | undefined
  name: string
  value: string
}) {
  return (
    <span sx={[styles.row, on ? styles.rowOn : null]}>
      {name}
      <span sx={styles.end}>
        <Chip on={on}>{value}</Chip>
      </span>
    </span>
  )
}

/** A small value in the code face, in ink while it is the one followed. */
export function Chip({
  on,
  children,
}: {
  on?: boolean | undefined
  children: React.ReactNode
}) {
  return <span sx={[styles.chip, on ? styles.chipOn : null]}>{children}</span>
}

/** A piece's last line: two counts, `[number, what]` each. */
export function Tally({
  start,
  end,
}: {
  start: readonly [count: number, what: string]
  end: readonly [count: number, what: string]
}) {
  return (
    <div sx={styles.tally}>
      {[start, end].map(([count, what]) => (
        <span key={what}>
          <span sx={styles.tallied}>{count}</span> {what}
        </span>
      ))}
    </div>
  )
}

/** Counts round `count`, a step every `every` ms; it stays on the first without motion. */
export function useTurn(count: number, every = 1800): number {
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(
      () => setTurn((value) => (value + 1) % count),
      every
    )
    return () => clearInterval(timer)
  }, [count, every])
  return turn
}
