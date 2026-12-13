import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    width: "16rem",
  }),
  label: css({ color: theme.ink, fontWeight: "500" }),
  control: css({
    width: "100%",
    height: "2.25rem",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    // The field found the value wrong.
    borderColor: {
      base: theme.line,
      ":hover": theme.quiet,
      "[data-invalid]": theme.danger,
    },
    borderRadius: "0.625rem",
    backgroundColor: { base: theme.surface, ":read-only": theme.raised },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    opacity: { ":disabled": "0.5", "[data-disabled]": "0.5" },
    pointerEvents: { ":disabled": "none", "[data-disabled]": "none" },
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
    "::placeholder": { color: theme.quiet, opacity: "1" },
  }),
  description: css({
    margin: "0",
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
  error: css({
    color: theme.danger,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    // What it animates in from, and out to.
    opacity: {
      base: "1",
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
    },
    transitionProperty: "opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
