import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // The quiet button, square: a fill under the pointer, and while it is pressed.
  toggle: css({
    display: "inline-flex",
    width: "2.25rem",
    height: "2.25rem",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    padding: "0",
    borderWidth: "1px",
    borderStyle: "solid",
    // It stays pressed until it is pressed again.
    borderColor: { base: "transparent", "[data-pressed]": theme.line },
    borderRadius: "0.625rem",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
      "[data-pressed]": theme.raised,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "600",
    cursor: "pointer",
    transitionProperty: "background-color, border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
}
