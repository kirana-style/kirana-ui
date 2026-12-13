import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** What every button here shares: the key's corner, its weight and its ring. */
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

/** In the popup, a dense place: the small buttons. */
const small = {
  ...key,
  height: "1.75rem",
  paddingInline: "0.75rem",
  borderRadius: "0.5rem",
} as const

/** The primary action: ink on white. */
const primary = {
  borderColor: theme.accent,
  backgroundColor: theme.accent,
  color: theme.onAccent,
  opacity: { ":hover": "0.9", ":active": "0.8" },
} as const

export default {
  root: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem",
  }),
  start: css({
    ...key,
    ...primary,
    height: "2.25rem",
    paddingInline: "0.875rem",
    borderRadius: "0.625rem",
  }),
  targets: css({ display: "flex", gap: "0.5rem" }),
  // What the tour points at, one after the other: pills.
  target: css({
    paddingBlock: "0.25rem",
    paddingInline: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "9999px",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontWeight: "500",
  }),
  // A layer over the page. The hole over the step's target is a box placed by the variables the
  // part writes, its shadow dimming everything around it. Round a pill, it is a pill.
  spotlight: css({
    position: "fixed",
    inset: "0",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    transitionProperty: "opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    "::before": {
      content: '""',
      position: "absolute",
      top: "var(--spotlight-top)",
      left: "var(--spotlight-left)",
      width: "var(--spotlight-width)",
      height: "var(--spotlight-height)",
      borderRadius: "9999px",
      boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.4)",
      // From one target to the next, the hole moves.
      transitionProperty: "top, left, width, height",
      transitionDuration: "200ms",
      transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    },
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
    // Grow from the point nearest the target.
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // A square turned on its corner, in the popup's fill, its hairline on the sides away from it.
  arrow: css({
    width: "0.625rem",
    height: "0.625rem",
    borderStyle: "solid",
    borderColor: theme.line,
    borderTopWidth: { base: "1px", '[data-side="top"]': "0" },
    borderLeftWidth: { base: "1px", '[data-side="top"]': "0" },
    borderRightWidth: { base: "1px", '[data-side="bottom"]': "0" },
    borderBottomWidth: { base: "1px", '[data-side="bottom"]': "0" },
    backgroundColor: theme.surface,
    rotate: "45deg",
    top: { '[data-side="bottom"]': "-0.3125rem" },
    bottom: { '[data-side="top"]': "-0.3125rem" },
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
  footer: css({ display: "flex", alignItems: "center", gap: "0.5rem" }),
  // The step's number keeps its width as it changes.
  count: css({
    marginInlineEnd: "auto",
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    fontVariantNumeric: "tabular-nums",
  }),
  // Outlined, on the surface. On the first step there is nowhere to go back to.
  back: css({
    ...small,
    borderColor: theme.line,
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: theme.ink,
    opacity: { "[data-disabled]": "0.5" },
    pointerEvents: { "[data-disabled]": "none" },
  }),
  next: css({ ...small, ...primary }),
}
