import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // The label round its textarea: the words above it, 0.5rem apart.
  label: css({
    display: "flex",
    width: "18rem",
    flexDirection: "column",
    gap: "0.5rem",
    color: theme.ink,
    fontWeight: "500",
  }),
  // The field's box, as tall as its text up to 10rem, then it scrolls.
  textarea: css({
    display: "block",
    width: "100%",
    maxHeight: "10rem",
    margin: "0",
    paddingBlock: "0.5rem",
    paddingInline: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.line, ":hover": theme.quiet },
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "400",
    resize: "none",
    scrollbarWidth: "thin",
    scrollbarColor: `${theme.line} transparent`,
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
