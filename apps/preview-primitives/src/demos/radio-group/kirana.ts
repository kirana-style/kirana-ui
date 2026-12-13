import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  root: css({ display: "flex", flexDirection: "column", gap: "0.75rem" }),
  option: css({
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
    color: theme.ink,
    fontWeight: "500",
    cursor: "pointer",
    userSelect: "none",
  }),
  // The box's rules, round.
  item: css({
    display: "inline-flex",
    width: "1.25rem",
    height: "1.25rem",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: {
      base: theme.line,
      ":hover": theme.quiet,
      "[data-checked]": theme.accent,
    },
    borderRadius: "9999px",
    backgroundColor: {
      base: theme.surface,
      "[data-checked]": theme.accent,
    },
    color: theme.onAccent,
    transitionProperty: "background-color, border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // The chosen one's dot, in the colour on the accent.
  indicator: css({
    width: "0.5rem",
    height: "0.5rem",
    borderRadius: "9999px",
    backgroundColor: "currentColor",
    // What the dot grows from, and shrinks to.
    scale: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    transitionProperty: "scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
