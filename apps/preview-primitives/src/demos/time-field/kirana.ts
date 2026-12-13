import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A label over its control.
  root: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "0.5rem",
  }),
  label: css({ color: theme.ink, fontWeight: "500" }),
  // The field's box. Its segments sit 0.25rem in, so their corner is 0.625rem less 0.25rem.
  field: css({
    display: "flex",
    width: "12rem",
    height: "2.25rem",
    alignItems: "center",
    paddingBlock: "0",
    paddingInline: "0.625rem",
    borderWidth: "1px",
    borderStyle: "solid",
    // The time is outside what it takes, half typed, or wrong by its field.
    borderColor: {
      base: theme.line,
      ":hover": theme.quiet,
      "[data-invalid]": theme.danger,
    },
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontVariantNumeric: "tabular-nums",
    opacity: { "[data-disabled]": "0.5" },
    pointerEvents: { "[data-disabled]": "none" },
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    // While a segment has focus, the whole field shows it.
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-within": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  segment: css({
    display: "flex",
    height: "1.75rem",
    alignItems: "center",
    paddingBlock: "0",
    paddingInline: { base: "0.25rem", '[data-segment="literal"]': "0" },
    borderRadius: "0.375rem",
    // The part being typed in.
    backgroundColor: { ":focus": theme.accent },
    // An empty part, and what stands between two parts.
    color: {
      ":focus": theme.onAccent,
      "[data-placeholder]": { ":not(:focus)": theme.quiet },
      '[data-segment="literal"]': theme.quiet,
    },
    caretColor: "transparent",
    outlineStyle: "none",
    transitionProperty: "background-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
