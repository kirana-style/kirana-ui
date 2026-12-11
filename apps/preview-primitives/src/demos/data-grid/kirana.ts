import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  stack: css({ display: "grid", justifyItems: "start", gap: "0.5rem" }),
  root: css({
    borderCollapse: "collapse",
    color: theme.ink,
    userSelect: "none",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // A chosen row.
  row: css({ backgroundColor: { "[data-selected]": theme.raised } }),
  column: css({
    paddingBlock: "0.5rem",
    paddingInline: "0.75rem",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: theme.line,
    // The column the rows are sorted by.
    color: { base: theme.quiet, "[data-sort-direction]": theme.ink },
    fontWeight: "500",
    textAlign: "start",
    // A header a press sorts by.
    backgroundColor: { "[data-sortable]:hover": theme.raised },
    cursor: { "[data-sortable]": "pointer" },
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
    paddingBlock: "0.5rem",
    paddingInline: "0.75rem",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: theme.line,
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
  box: css({
    display: "flex",
    width: "1.25rem",
    height: "1.25rem",
    alignItems: "center",
    justifyContent: "center",
    padding: "0",
    borderWidth: "1px",
    borderStyle: "solid",
    // Every row chosen, or some of them.
    borderColor: {
      base: theme.line,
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
    fontWeight: "inherit",
    fontSize: "0.75rem",
    lineHeight: "1",
    cursor: "pointer",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  hint: css({ margin: "0", color: theme.quiet }),
}
