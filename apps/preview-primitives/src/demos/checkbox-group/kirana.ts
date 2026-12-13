import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  group: css({ display: "flex", flexDirection: "column", gap: "0.75rem" }),
  // Under the parent's words: a box's width and the gap after it.
  list: css({
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    paddingInlineStart: "1.875rem",
  }),
  option: css({
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
    color: theme.ink,
    fontWeight: "500",
    cursor: "pointer",
    userSelect: "none",
  }),
  // A small control: a key's corner would make it a circle, which a radio is.
  box: css({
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
      "[data-indeterminate]": theme.accent,
    },
    borderRadius: "0.375rem",
    backgroundColor: {
      base: theme.surface,
      "[data-checked]": theme.accent,
      "[data-indeterminate]": theme.accent,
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
  mark: css({
    display: "flex",
    // What the mark animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.5", "[data-ending-style]": "0.5" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
