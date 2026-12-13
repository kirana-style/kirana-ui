import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  stack: css({ display: "grid", justifyItems: "start", gap: "0.75rem" }),
  // A quiet table: a header, hairlines between the rows, figures that keep their width.
  root: css({
    borderCollapse: "collapse",
    color: theme.ink,
    fontVariantNumeric: "tabular-nums",
    userSelect: "none",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  row: css({
    // A hairline between the rows, none under the last.
    borderBottomWidth: { ":not(:last-child)": "1px" },
    borderBottomStyle: { ":not(:last-child)": "solid" },
    borderBottomColor: { ":not(:last-child)": theme.line },
    // Under the pointer, and chosen.
    backgroundColor: {
      ":hover": theme.raised,
      "[data-selected]": theme.raised,
    },
  }),
  column: css({
    height: "2.25rem",
    paddingBlock: "0",
    paddingInline: "0.75rem",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: theme.line,
    // A header a press sorts by darkens under the pointer, and the column sorted by is ink.
    color: {
      base: theme.quiet,
      "[data-sortable]": { ":hover": theme.ink },
      "[data-sort-direction]": theme.ink,
    },
    fontSize: "0.8125rem",
    fontWeight: "500",
    textAlign: "start",
    cursor: { "[data-sortable]": "pointer" },
    transitionProperty: "color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
  heading: css({
    display: "inline-flex",
    alignItems: "center",
    gap: "0.25rem",
  }),
  icon: css({ display: "block", flexShrink: "0" }),
  cell: css({
    height: "2.5rem",
    paddingBlock: "0",
    paddingInline: "0.75rem",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
  // A checkbox: a key's corner would make it a circle.
  box: css({
    display: "inline-flex",
    width: "1.25rem",
    height: "1.25rem",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    padding: "0",
    borderWidth: "1px",
    borderStyle: "solid",
    // Every row chosen, or some of them.
    borderColor: {
      base: theme.line,
      ":hover": theme.quiet,
      "[data-checked]": theme.accent,
      "[data-indeterminate]": theme.accent,
    },
    borderRadius: "0.375rem",
    backgroundColor: {
      base: theme.surface,
      "[data-checked]": theme.accent,
      "[data-indeterminate]": theme.accent,
    },
    color: theme.onAccent,
    fontFamily: "inherit",
    fontSize: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    // As CSS's `font: inherit`, which carries the table's figures too.
    fontVariantNumeric: "inherit",
    verticalAlign: "middle",
    cursor: "pointer",
    opacity: { "[data-disabled]": "0.5" },
    pointerEvents: { "[data-disabled]": "none" },
    transitionProperty: "background-color, border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  hint: css({
    margin: "0",
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    fontVariantNumeric: "tabular-nums",
  }),
}
