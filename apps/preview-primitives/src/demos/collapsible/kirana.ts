import { css, relation } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** The trigger, whose chevron reads whether its panel is open. */
const trigger = relation("collapsibleTrigger")

export default {
  root: css({ width: "16rem" }),
  // The secondary button, across the whole width, its chevron at the end.
  trigger: css(trigger.anchor, {
    display: "flex",
    width: "100%",
    height: "2.25rem",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
    margin: "0",
    paddingBlock: "0",
    paddingInlineStart: "0.875rem",
    paddingInlineEnd: "0.75rem",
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
    fontWeight: "500",
    cursor: "pointer",
    opacity: { ":disabled": "0.5", "[data-disabled]": "0.5" },
    pointerEvents: { ":disabled": "none", "[data-disabled]": "none" },
    transitionProperty: "background-color, border-color, opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // The chevron turns over while the panel is open.
  icon: css({
    flexShrink: "0",
    color: theme.quiet,
    rotate: { [trigger.parent("[data-panel-open]")]: "180deg" },
    transitionProperty: "rotate",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // Its height is the component's to write, as it opens and closes.
  panel: css({
    overflow: "hidden",
    height: {
      base: "var(--collapsible-panel-height)",
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
    },
    transitionProperty: "height",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // Spaced from the trigger inside the panel, so the space folds away with it.
  list: css({
    marginTop: "0.5rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
  }),
  // A hairline between the keys, none under the last.
  code: css({
    margin: "0",
    paddingBlock: "0.5rem",
    paddingInline: "0.875rem",
    fontFamily: "ui-monospace, monospace",
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    borderBottomWidth: { ":not(:last-child)": "1px" },
    borderBottomStyle: { ":not(:last-child)": "solid" },
    borderBottomColor: { ":not(:last-child)": theme.line },
  }),
}
