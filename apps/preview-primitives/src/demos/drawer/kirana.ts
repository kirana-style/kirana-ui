import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** How the drawer and its backdrop move: quick to start, slow to settle. */
const glide = {
  transitionDuration: { base: "250ms", "[data-swiping]": "0s" },
  transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
} as const

export default {
  // Outlined, on the surface: the secondary button.
  button: css({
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
  // It fades as the drawer is dragged away; no easing while it is dragged.
  backdrop: css({
    position: "fixed",
    inset: "0",
    backgroundColor: "rgb(0 0 0 / 0.4)",
    opacity: {
      base: "calc(1 - var(--drawer-swipe-progress, 0))",
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
    },
    transitionProperty: "opacity",
    ...glide,
  }),
  // A pane held 0.5rem off the bottom edge, which it slides in from. It follows the finger: the
  // library says how far it was dragged.
  popup: css({
    position: "fixed",
    right: "0.5rem",
    bottom: "0.5rem",
    left: "0.5rem",
    maxWidth: "28rem",
    marginBlock: "0",
    marginInline: "auto",
    paddingBlockStart: "0.75rem",
    paddingBlockEnd: "1.5rem",
    paddingInline: "1.5rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    touchAction: "none",
    translate: {
      base: "0 var(--drawer-swipe-movement-y, 0px)",
      "[data-starting-style]": "0 calc(100% + 0.5rem)",
      "[data-ending-style]": "0 calc(100% + 0.5rem)",
    },
    transitionProperty: "translate",
    ...glide,
  }),
  // Under it, the title starts 1.5rem from the top, as far as the sides are.
  handle: css({
    width: "2.5rem",
    height: "0.25rem",
    marginBlockStart: "0",
    marginBlockEnd: "0.5rem",
    marginInline: "auto",
    borderRadius: "9999px",
    backgroundColor: theme.line,
  }),
  title: css({
    margin: "0",
    fontSize: "1rem",
    lineHeight: "1.5rem",
    fontWeight: "600",
  }),
  description: css({
    marginBlockStart: "0.25rem",
    marginBlockEnd: "0",
    marginInline: "0",
    color: theme.quiet,
  }),
  actions: css({
    display: "flex",
    justifyContent: "flex-end",
    marginBlockStart: "1.5rem",
  }),
}
