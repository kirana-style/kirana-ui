import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** The arrows and the days are one key: square, quiet, as wide as a column. */
const key = {
  display: "inline-flex",
  width: "2.25rem",
  height: "2.25rem",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  padding: "0",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "0.375rem",
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontVariantNumeric: "tabular-nums",
  cursor: "pointer",
  opacity: { "[data-disabled]": "0.5" },
  pointerEvents: { "[data-disabled]": "none" },
  transitionProperty: "background-color, border-color, color",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

export default {
  stack: css({ display: "grid", justifyItems: "center", gap: "0.5rem" }),
  // A panel: its keys sit 0.5rem in, so their corner is 0.875rem less 0.5rem.
  root: css({
    padding: "0.5rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
  }),
  header: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  }),
  heading: css({ fontWeight: "500", fontVariantNumeric: "tabular-nums" }),
  arrow: css({
    ...key,
    borderColor: "transparent",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: theme.ink,
    fontWeight: "inherit",
    opacity: { ":disabled": "0.5", "[data-disabled]": "0.5" },
    pointerEvents: { ":disabled": "none", "[data-disabled]": "none" },
  }),
  grid: css({ borderCollapse: "collapse" }),
  weekday: css({
    height: "1.5rem",
    padding: "0",
    color: theme.quiet,
    fontSize: "0.8125rem",
    fontWeight: "400",
    textAlign: "center",
  }),
  cell: css({ padding: "0" }),
  // The days either side are quiet; today is outlined, the chosen day filled.
  day: css({
    ...key,
    borderColor: {
      base: "transparent",
      "[data-today]": { ":not([data-selected])": theme.line },
    },
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
      "[data-selected]": theme.accent,
    },
    color: {
      base: theme.ink,
      "[data-outside-month]": { ":not([data-selected])": theme.quiet },
      "[data-selected]": theme.onAccent,
    },
    fontWeight: {
      base: "inherit",
      "[data-today]": { ":not([data-selected])": "500" },
    },
  }),
  chosen: css({
    margin: "0",
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
}
