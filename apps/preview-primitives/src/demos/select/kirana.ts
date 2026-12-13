import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  trigger: css({
    display: "flex",
    width: "12rem",
    height: "2.25rem",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
    paddingBlock: "0",
    paddingInlineStart: "0.875rem",
    paddingInlineEnd: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    // Pressed, and while its list is open.
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.raised,
      "[data-popup-open]": theme.raised,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // While nothing is chosen, the value is the placeholder.
  value: css({ color: { "[data-placeholder]": theme.quiet } }),
  icon: css({ display: "block", flexShrink: "0", color: theme.quiet }),
  // The positioner around it carries the geometry: the trigger's width, the room there is. It
  // floats over the page: the shadow of what floats.
  popup: css({
    minWidth: "var(--anchor-width)",
    maxHeight: "var(--available-height)",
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
    cursor: "default",
    userSelect: "none",
    outlineStyle: "none",
    // The item the pointer or the keyboard is on.
    backgroundColor: { "[data-highlighted]": theme.raised },
    color: { "[data-disabled]": theme.quiet },
    fontWeight: { "[data-selected]": "500" },
    pointerEvents: { "[data-disabled]": "none" },
  }),
  // The check, at the row's end.
  indicator: css({
    display: "flex",
    marginInlineStart: "auto",
    color: theme.ink,
  }),
}
