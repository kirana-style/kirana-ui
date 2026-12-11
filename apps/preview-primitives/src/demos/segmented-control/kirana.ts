import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // What the indicator is placed against.
  root: css({
    position: "relative",
    display: "flex",
    padding: "0.25rem",
    borderRadius: "0.5rem",
    backgroundColor: theme.raised,
  }),
  // The mark behind the chosen item: the part carries that item's place and size. Until the
  // choice first moves, it is drawn in place, without sliding there.
  indicator: css({
    position: "absolute",
    top: "var(--checked-item-top)",
    left: "var(--checked-item-left)",
    width: "var(--checked-item-width)",
    height: "var(--checked-item-height)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.375rem",
    backgroundColor: theme.surface,
    transitionProperty: {
      base: "left, width",
      '[data-activation-direction="none"]': "none",
    },
    transitionDuration: "200ms",
    transitionTimingFunction: "ease",
  }),
  // Positioned, so the items are drawn above the indicator that comes before them.
  item: css({
    position: "relative",
    paddingBlock: "0.25rem",
    paddingInline: "0.75rem",
    borderRadius: "0.375rem",
    color: {
      base: theme.quiet,
      ":hover": theme.ink,
      "[data-checked]": theme.ink,
    },
    fontWeight: "500",
    cursor: "pointer",
    userSelect: "none",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
}
