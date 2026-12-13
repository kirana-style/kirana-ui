import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A key that holds the menus' triggers, 0.25rem in.
  bar: css({
    display: "inline-flex",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
  }),
  // The bar's corner less its padding: concentric with it.
  trigger: css({
    display: "inline-flex",
    height: "1.75rem",
    alignItems: "center",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: "0.375rem",
    // Under the pointer, pressed, and while its menu is open.
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.raised,
      "[data-popup-open]": theme.raised,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "500",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // It floats over the page, 6px under the bar.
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
  // The check, at the row's end.
  check: css({ display: "flex", marginInlineStart: "auto" }),
  // Across the whole popup, through its padding.
  separator: css({
    height: "1px",
    marginBlock: "0.25rem",
    marginInline: "-0.25rem",
    backgroundColor: theme.line,
  }),
}
