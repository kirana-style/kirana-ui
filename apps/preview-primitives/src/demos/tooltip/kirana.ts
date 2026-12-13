import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // Outlined, on the surface: the secondary button.
  trigger: css({
    display: "inline-flex",
    height: "2.25rem",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "500",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transitionProperty: "background-color, border-color, opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // The small form of a popup: ink, no hairline. It grows from its trigger.
  popup: css({
    paddingBlock: "0.25rem",
    paddingInline: "0.5rem",
    borderRadius: "0.5rem",
    backgroundColor: theme.accent,
    color: theme.onAccent,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    boxShadow: theme.shadow,
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // A square turned on its corner, half of it past the edge the trigger is beyond.
  arrow: css({
    width: "0.625rem",
    height: "0.625rem",
    backgroundColor: theme.accent,
    rotate: "45deg",
    top: { '[data-side="bottom"]': "-0.3125rem" },
    bottom: { '[data-side="top"]': "-0.3125rem" },
  }),
}
