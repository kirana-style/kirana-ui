import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  text: css({ margin: "0", color: theme.quiet }),
  // A link: its corner is the focus ring's.
  trigger: css({
    borderRadius: "0.375rem",
    color: theme.ink,
    fontWeight: "500",
    textDecorationLine: "underline",
    textDecorationColor: { base: theme.line, ":hover": "currentColor" },
    textUnderlineOffset: "0.25rem",
    transitionProperty: "text-decoration-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // A card of words: 1rem in. It floats over the page, and grows from its trigger.
  popup: css({
    display: "flex",
    width: "16rem",
    flexDirection: "column",
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  name: css({ fontSize: "1rem", lineHeight: "1.5rem", fontWeight: "600" }),
  handle: css({
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
  bio: css({ marginBlockStart: "0.75rem" }),
}
