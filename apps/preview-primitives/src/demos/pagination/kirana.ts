import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** The small quiet button, square: a page, or a step with its chevron alone. */
const key = {
  display: "inline-flex",
  minWidth: "1.75rem",
  height: "1.75rem",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  paddingBlock: "0",
  paddingInline: "0.25rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "0.5rem",
  color: theme.ink,
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontWeight: "500",
  fontVariantNumeric: "tabular-nums",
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
  root: css({ display: "flex", alignItems: "center", gap: "0.25rem" }),
  // On the first page there is none before, on the last none after.
  step: css({
    ...key,
    borderColor: "transparent",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
    },
    opacity: { "[data-disabled]": "0.5" },
    pointerEvents: { "[data-disabled]": "none" },
  }),
  // The page shown: pressed, raised with a hairline.
  item: css({
    ...key,
    borderColor: { base: "transparent", "[data-selected]": theme.line },
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
      "[data-selected]": theme.raised,
    },
  }),
  ellipsis: css({
    display: "inline-flex",
    width: "1.75rem",
    height: "1.75rem",
    alignItems: "center",
    justifyContent: "center",
    color: theme.quiet,
  }),
}
