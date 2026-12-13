import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** Quiet buttons: no border, a fill under the pointer and while open. */
const key = {
  display: "inline-flex",
  height: "2.25rem",
  alignItems: "center",
  gap: "0.25rem",
  margin: "0",
  paddingBlock: "0",
  paddingInlineStart: "0.875rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "transparent",
  borderRadius: "0.625rem",
  color: theme.ink,
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontWeight: "500",
  textDecorationLine: "none",
  cursor: "pointer",
  transitionProperty: "background-color",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

export default {
  list: css({
    display: "flex",
    gap: "0.25rem",
    margin: "0",
    padding: "0",
    listStyleType: "none",
  }),
  trigger: css({
    ...key,
    // The chevron's own room stands in for some of the padding at the end.
    paddingInlineEnd: "0.75rem",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.raised,
      "[data-popup-open]": theme.raised,
    },
  }),
  // The chevron turns over while its content is shown.
  icon: css({
    display: "flex",
    color: theme.quiet,
    rotate: { "[data-popup-open]": "180deg" },
    transitionProperty: "rotate",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  link: css({
    ...key,
    paddingInlineEnd: "0.875rem",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.raised,
    },
  }),
  // The one panel every item's content is shown in. It takes the open content's size, so it
  // grows and shrinks from one item to the next: its border, 1px a side, is added to that size.
  popup: css({
    position: "relative",
    width: "calc(var(--popup-width) + 2px)",
    height: "calc(var(--popup-height) + 2px)",
    overflow: "hidden",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    // Grow from the point nearest the trigger.
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale, width, height",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // The links stand 0.25rem in from the panel's edge.
  content: css({
    // The content that is leaving steps out of the way of the one coming in.
    position: { base: "static", "[data-ending-style]": "absolute" },
    top: "0",
    left: "0",
    display: "grid",
    width: "18rem",
    padding: "0.25rem",
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    transitionProperty: "opacity",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // The panel's corner less the content's padding: concentric with it.
  card: css({
    display: "flex",
    flexDirection: "column",
    paddingBlock: "0.5rem",
    paddingInline: "0.625rem",
    borderRadius: "0.625rem",
    backgroundColor: { ":hover": theme.raised },
    color: theme.ink,
    textDecorationLine: "none",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    // Inside the panel, which clips what is outside it.
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
  cardTitle: css({ fontWeight: "500" }),
  cardText: css({
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
}
