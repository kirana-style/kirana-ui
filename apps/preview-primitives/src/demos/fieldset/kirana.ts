import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    width: "16rem",
    minWidth: "0",
    margin: "0",
    padding: "0",
    borderWidth: "0",
  }),
  // The fieldset's title.
  legend: css({
    padding: "0",
    color: theme.ink,
    fontSize: "1rem",
    lineHeight: "1.5rem",
    fontWeight: "600",
  }),
  field: css({ display: "flex", flexDirection: "column", gap: "0.5rem" }),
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
    backgroundColor: theme.surface,
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
    "::placeholder": { color: theme.quiet, opacity: "1" },
  }),
}
