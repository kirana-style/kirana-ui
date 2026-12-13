import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  frame: css({ display: "grid", gap: "1rem", width: "14rem" }),
  // A label over its control.
  field: css({ display: "grid", gap: "0.5rem" }),
  label: css({ color: theme.ink, fontWeight: "500" }),
  input: css({
    width: "100%",
    height: "2.25rem",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.line, ":hover": theme.quiet },
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // A panel round the code. Its padding is the quiet zone a reader needs, and at 1rem the square
  // code inside is clear of its corner. Too long for a code, the panel says so.
  root: css({
    // Dark on light by night too: a reader's camera may not read a light code on dark.
    colorScheme: "light",
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.line, "[data-invalid]": theme.danger },
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
  }),
  code: css({
    display: "block",
    width: "100%",
    height: "auto",
    shapeRendering: "crispEdges",
  }),
  pattern: css({ fill: theme.ink }),
}
