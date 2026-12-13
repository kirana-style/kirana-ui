import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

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
  // A corner of the page. The toasts are stacked on its bottom edge.
  viewport: css({
    position: "fixed",
    right: "1rem",
    bottom: "1rem",
    width: "20rem",
  }),
  // A pane that floats over the page. Each toast says where it is in the stack (--toast-index,
  // 0 for the newest): one behind is a little higher and a little smaller, and under the ones
  // in front.
  toast: css({
    position: "absolute",
    right: "0",
    bottom: "0",
    zIndex: "calc(10 - var(--toast-index))",
    display: "flex",
    width: "100%",
    alignItems: "center",
    gap: "0.75rem",
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    boxShadow: theme.shadow,
    userSelect: "none",
    transformOrigin: "top",
    // Expanded (the pointer or focus is on the stack), each one stands above those in front.
    translate: {
      base: "var(--toast-swipe-movement-x, 0px) calc(var(--toast-index) * -0.5rem)",
      "[data-expanded]":
        "var(--toast-swipe-movement-x, 0px) calc(var(--toast-index) * -0.5rem - var(--toast-offset-y, 0px))",
    },
    scale: {
      base: "calc(1 - var(--toast-index) * 0.05)",
      "[data-expanded]": "1",
    },
    // What it animates in from, and out to. One behind as many as are shown is not seen.
    opacity: {
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
      "[data-limited]": "0",
    },
    transform: {
      "[data-starting-style]": "translateY(100%)",
      "[data-ending-style]": "translateY(100%)",
    },
    transitionProperty: "translate, scale, transform, opacity",
    // A dragged toast follows the pointer at once.
    transitionDuration: { base: "250ms", "[data-swiping]": "0s" },
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
    // Fills the gap under a toast, so the pointer stays on the stack between two.
    "::after": {
      content: '""',
      position: "absolute",
      top: "100%",
      left: "0",
      width: "100%",
      height: "0.5rem",
    },
  }),
  content: css({
    flexGrow: "1",
    flexShrink: "1",
    flexBasis: "0%",
    minWidth: "0",
  }),
  title: css({ color: theme.ink, fontWeight: "500" }),
  description: css({
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
  // A small quiet icon button, more than the toast's corner in from its edges: its own corner.
  close: css({
    display: "inline-flex",
    width: "1.75rem",
    height: "1.75rem",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    padding: "0",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: "0.5rem",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: { base: theme.quiet, ":hover": theme.ink },
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    cursor: "pointer",
    transitionProperty: "background-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
}
