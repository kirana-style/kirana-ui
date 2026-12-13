import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A label over its field, 0.5rem apart.
  label: css({
    display: "flex",
    width: "16rem",
    flexDirection: "column",
    gap: "0.5rem",
    color: theme.ink,
    fontWeight: "500",
  }),
  input: css({
    width: "100%",
    height: "2.25rem",
    margin: "0",
    paddingBlock: "0",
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
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
    "::placeholder": { color: theme.quiet, opacity: "1" },
  }),
  // As wide as the input, as tall as there is room for, up to 14rem.
  popup: css({
    width: "var(--anchor-width)",
    maxHeight: "min(var(--available-height), 14rem)",
    overflowY: "auto",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    outlineStyle: "none",
    scrollbarWidth: "thin",
    scrollbarColor: `${theme.line} transparent`,
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  item: css({
    display: "flex",
    height: "2rem",
    alignItems: "center",
    gap: "0.5rem",
    paddingBlock: "0",
    paddingInlineStart: "0.625rem",
    paddingInlineEnd: "0.5rem",
    // The popup's corner less its padding: concentric with it.
    borderRadius: "0.625rem",
    // The item the pointer or the keyboard is on.
    backgroundColor: { "[data-highlighted]": theme.raised },
    cursor: "default",
    userSelect: "none",
    outlineStyle: "none",
  }),
  // Shaped as a row, quiet.
  empty: css({
    display: "flex",
    height: "2rem",
    alignItems: "center",
    paddingBlock: "0",
    paddingInline: "0.625rem",
    color: theme.quiet,
  }),
}
