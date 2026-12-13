import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** What every button shares: its size, its corner, its focus ring and its disabled state. */
const key = {
  display: "inline-flex",
  height: "2.25rem",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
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
  pointerEvents: { ":disabled": "none", "[data-disabled]": "none" },
  transitionProperty: "background-color, border-color, opacity",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

export default {
  row: css({ display: "flex", gap: "0.5rem" }),
  // The primary action: ink on white. The count keeps its width as it changes.
  button: css({
    ...key,
    borderColor: theme.accent,
    backgroundColor: theme.accent,
    color: theme.onAccent,
    fontVariantNumeric: "tabular-nums",
    opacity: {
      ":hover": "0.9",
      ":active": "0.8",
      ":disabled": "0.5",
      "[data-disabled]": "0.5",
    },
  }),
  // Outlined, on the surface.
  secondary: css({
    ...key,
    borderColor: theme.line,
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: theme.ink,
    opacity: { ":disabled": "0.5", "[data-disabled]": "0.5" },
  }),
}
