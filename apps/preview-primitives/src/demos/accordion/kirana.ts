import { css, relation } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** The trigger, whose chevron reads whether its panel is open. */
const trigger = relation("trigger")

export default {
  root: css({ width: "20rem" }),
  // A hairline between the items, none under the last.
  item: css({
    borderBottomWidth: { ":not(:last-child)": "1px" },
    borderBottomStyle: { ":not(:last-child)": "solid" },
    borderBottomColor: { ":not(:last-child)": theme.line },
  }),
  header: css({ margin: "0", fontSize: "inherit", fontWeight: "500" }),
  trigger: css(trigger.anchor, {
    display: "flex",
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    paddingBlock: "0.75rem",
    paddingInline: "0",
    borderStyle: "none",
    borderRadius: "0.375rem",
    backgroundColor: "transparent",
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "inherit",
    textAlign: "start",
    textDecorationLine: { base: "none", ":hover": "underline" },
    cursor: "pointer",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // The chevron turns over while its panel is open.
  icon: css({
    flexShrink: "0",
    color: theme.quiet,
    rotate: { [trigger.parent("[data-panel-open]")]: "180deg" },
    transitionProperty: "rotate",
    transitionDuration: "200ms",
    transitionTimingFunction: "ease-out",
  }),
  panel: css({
    overflow: "hidden",
    height: {
      base: "var(--accordion-panel-height)",
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
    },
    transitionProperty: "height",
    transitionDuration: "200ms",
    transitionTimingFunction: "ease-out",
  }),
  text: css({ margin: "0", paddingBottom: "0.75rem", color: theme.quiet }),
}
