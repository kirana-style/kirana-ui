import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** What both buttons share: the key's corner, its weight and its ring. */
const key = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  paddingBlock: "0",
  borderWidth: "1px",
  borderStyle: "solid",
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
} as const

export default {
  // Outlined, on the surface: under the pointer, pressed, and while it is open.
  trigger: css({
    ...key,
    height: "2.25rem",
    paddingInline: "0.875rem",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.raised,
      "[data-popup-open]": theme.raised,
    },
    color: theme.ink,
  }),
  // A popover of words: 1rem in, so what it holds keeps its own corners.
  popup: css({
    width: "16rem",
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    outlineStyle: "none",
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  title: css({
    margin: "0",
    fontSize: "1rem",
    lineHeight: "1.5rem",
    fontWeight: "600",
  }),
  description: css({
    marginBlockStart: "0.25rem",
    marginBlockEnd: "1rem",
    marginInline: "0",
    color: theme.quiet,
  }),
  // The primary action, small: a popover is a dense place.
  close: css({
    ...key,
    height: "1.75rem",
    paddingInline: "0.75rem",
    borderColor: theme.accent,
    borderRadius: "0.5rem",
    backgroundColor: theme.accent,
    color: theme.onAccent,
    opacity: { ":hover": "0.9", ":active": "0.8" },
  }),
}
