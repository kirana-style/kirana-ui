import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

const ring = css({
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
})

export default {
  root: css({ width: "18rem" }),
  // What scrolls, a slide at a time. It holds the slides, so it has the corner of what holds
  // others, and clips them to it. The arrows and the dots move it: no scrollbar.
  viewport: css(ring, {
    display: "flex",
    overflowX: "auto",
    borderRadius: "0.875rem",
    scrollSnapType: "x mandatory",
    scrollBehavior: "smooth",
    scrollbarWidth: "none",
  }),
  item: css({
    display: "flex",
    flexGrow: "0",
    flexShrink: "0",
    flexBasis: "auto",
    width: "100%",
    height: "8rem",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    backgroundColor: theme.raised,
    scrollSnapAlign: "start",
  }),
  title: css({ margin: "0", color: theme.ink, fontWeight: "500" }),
  text: css({ margin: "0", color: theme.quiet }),
  controls: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "0.75rem",
  }),
  // The secondary button, square, its chevron alone; disabled at either end.
  arrow: css(ring, {
    display: "inline-flex",
    width: "2.25rem",
    height: "2.25rem",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    padding: "0",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.line,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    cursor: "pointer",
    opacity: { "[data-disabled]": "0.5" },
    pointerEvents: { "[data-disabled]": "none" },
    transitionProperty: "background-color, border-color, opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  dots: css({ display: "flex", gap: "0.5rem" }),
  dot: css(ring, {
    width: "0.5rem",
    height: "0.5rem",
    margin: "0",
    padding: "0",
    borderWidth: "0",
    borderRadius: "9999px",
    // The slide in view.
    backgroundColor: {
      base: theme.line,
      ":hover": theme.quiet,
      "[data-current]": theme.accent,
    },
    color: "inherit",
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
