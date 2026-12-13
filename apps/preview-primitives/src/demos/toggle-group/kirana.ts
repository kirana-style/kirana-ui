import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A key, its pieces 0.25rem in: their corner is its 0.625rem less that, 0.375rem.
  group: css({
    display: "inline-flex",
    padding: "0.25rem",
    borderRadius: "0.625rem",
    backgroundColor: theme.raised,
  }),
  toggle: css({
    height: "1.75rem",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    // The chosen one: the surface, with a hairline.
    borderColor: { base: "transparent", "[data-pressed]": theme.line },
    borderRadius: "0.375rem",
    backgroundColor: { base: "transparent", "[data-pressed]": theme.surface },
    color: {
      base: theme.quiet,
      ":hover": theme.ink,
      "[data-pressed]": theme.ink,
    },
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "500",
    cursor: "pointer",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
}
