import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  label: css({
    display: "flex",
    width: "18rem",
    flexDirection: "column",
    gap: "0.25rem",
    color: theme.ink,
    fontWeight: "500",
  }),
  textarea: css({
    display: "block",
    width: "100%",
    margin: "0",
    paddingBlock: "0.5rem",
    paddingInline: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.5rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "400",
    resize: "none",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
    "::placeholder": { color: theme.quiet, opacity: "1" },
  }),
  // Placed at the caret: the positioner says how much room there is, and where to grow from.
  popup: css({
    width: "12rem",
    maxHeight: "min(var(--available-height), 14rem)",
    overflowY: "auto",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.5rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    transformOrigin: "var(--transform-origin)",
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.95", "[data-ending-style]": "0.95" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  item: css({
    paddingBlock: "0.25rem",
    paddingInline: "0.5rem",
    borderRadius: "0.375rem",
    // The one Enter chooses: the arrows move it, and so does the pointer.
    backgroundColor: { "[data-highlighted]": theme.raised },
    cursor: "default",
  }),
  empty: css({
    paddingBlock: "0.25rem",
    paddingInline: "0.5rem",
    color: theme.quiet,
  }),
}
