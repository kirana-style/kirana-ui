import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  field: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.75rem",
  }),
  root: css({
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  }),
  // The one real input, laid over the cells and unseen. A press goes through it to a cell.
  input: css({
    position: "absolute",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    margin: "0",
    padding: "0",
    borderWidth: "0",
    backgroundColor: "transparent",
    color: "inherit",
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    opacity: "0",
    pointerEvents: "none",
  }),
  group: css({ display: "flex", gap: "0.5rem" }),
  // A cell is a key: the field's box, a little taller, its digit larger.
  slot: css({
    display: "flex",
    width: "2.5rem",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.line, ":hover": theme.quiet },
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontSize: "1.125rem",
    lineHeight: "1.75rem",
    fontWeight: "500",
    fontVariantNumeric: "tabular-nums",
    cursor: "text",
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    // The cell the next digit goes in: the focus ring is drawn here.
    outlineWidth: "2px",
    outlineStyle: { base: "none", "[data-active]": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  caret: css({ width: "1px", height: "1.25rem", backgroundColor: theme.ink }),
  separator: css({
    width: "0.5rem",
    height: "1px",
    backgroundColor: theme.quiet,
  }),
  hint: css({
    margin: "0",
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
}
