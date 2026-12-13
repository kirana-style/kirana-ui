import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // The area a right click opens the menu in: a box, its edge dashed.
  area: css({
    display: "flex",
    width: "16rem",
    height: "8rem",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    borderWidth: "1px",
    borderStyle: "dashed",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: { "[data-popup-open]": theme.raised },
    color: theme.ink,
    fontWeight: "500",
    userSelect: "none",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  hint: css({
    color: theme.quiet,
    fontSize: "0.8125rem",
    fontWeight: "400",
    lineHeight: "1.25rem",
  }),
  // It floats over the page, and grows from where the pointer was.
  popup: css({
    minWidth: "12rem",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    outlineStyle: "none",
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
  // Across the whole popup, through its padding.
  separator: css({
    height: "1px",
    marginBlock: "0.25rem",
    marginInline: "-0.25rem",
    backgroundColor: theme.line,
  }),
}
