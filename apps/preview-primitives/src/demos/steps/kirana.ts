import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

const ring = {
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

/** What Back and Next share: the button's size, its corner, its focus ring, its disabled state. */
const key = {
  ...ring,
  display: "inline-flex",
  height: "2.25rem",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  paddingBlock: "0",
  paddingInline: "0.875rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "0.625rem",
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontWeight: "500",
  whiteSpace: "nowrap",
  cursor: "pointer",
  pointerEvents: { "[data-disabled]": "none" },
  transitionProperty: "background-color, border-color, opacity",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
} as const

// The steps' contents take no `display` here, so the library's `hidden` attribute holds.
export default {
  root: css({ display: "grid", gap: "1rem", width: "24rem" }),
  list: css({ display: "flex", alignItems: "center", gap: "0.5rem" }),
  // Every step but the last shares the room left, for its line to the next.
  item: css({
    display: "flex",
    flexGrow: { base: "1", ":last-child": "0" },
    flexShrink: { base: "1", ":last-child": "0" },
    flexBasis: { base: "0%", ":last-child": "auto" },
    alignItems: "center",
    gap: "0.5rem",
  }),
  // A pill: its mark sits 0.25rem in, a circle in a circle.
  trigger: css({
    ...ring,
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    margin: "0",
    paddingBlock: "0.25rem",
    paddingInlineStart: "0.25rem",
    paddingInlineEnd: "0.75rem",
    borderWidth: "0",
    borderRadius: "9999px",
    backgroundColor: { base: "transparent", ":hover": theme.raised },
    color: {
      base: theme.quiet,
      "[data-current]": theme.ink,
      "[data-complete]": theme.ink,
    },
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "500",
    whiteSpace: "nowrap",
    cursor: "pointer",
    // A step still to come: in order only, it cannot be gone to yet.
    pointerEvents: { "[data-disabled]": "none" },
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  indicator: css({
    display: "flex",
    width: "1.5rem",
    height: "1.5rem",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: {
      base: theme.line,
      "[data-current]": theme.accent,
      "[data-complete]": theme.accent,
    },
    borderRadius: "9999px",
    backgroundColor: { base: theme.surface, "[data-complete]": theme.accent },
    color: { "[data-complete]": theme.onAccent },
    fontSize: "0.8125rem",
    fontVariantNumeric: "tabular-nums",
    lineHeight: "1.25rem",
  }),
  tick: css({ display: "block" }),
  // The line to the next step, filled once this one is done.
  separator: css({
    flexGrow: "1",
    height: "1px",
    backgroundColor: { base: theme.line, "[data-complete]": theme.accent },
  }),
  content: css({
    ...ring,
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    color: theme.quiet,
  }),
  controls: css({ display: "flex", justifyContent: "space-between" }),
  // Back is the secondary button; disabled on the first step.
  back: css({
    ...key,
    borderColor: theme.line,
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: theme.ink,
    opacity: { "[data-disabled]": "0.5" },
  }),
  // Next is the primary button; disabled once every step is done.
  next: css({
    ...key,
    borderColor: theme.accent,
    backgroundColor: theme.accent,
    color: theme.onAccent,
    opacity: { ":hover": "0.9", ":active": "0.8", "[data-disabled]": "0.5" },
  }),
}
