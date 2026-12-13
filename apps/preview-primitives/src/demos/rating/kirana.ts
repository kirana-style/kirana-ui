import { css, relation } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** An item, whose filled star reads how much of it the value fills. */
const item = relation("item")

export default {
  // A label over its control, a hint under it.
  field: css({ display: "grid", justifyItems: "start", gap: "0.5rem" }),
  label: css({ color: theme.ink, fontWeight: "500" }),
  root: css({ display: "flex" }),
  // An item is a small key holding its star; the filled star is drawn over the empty one.
  star: css(item.anchor, {
    position: "relative",
    display: "inline-flex",
    width: "1.75rem",
    height: "1.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.5rem",
    cursor: "pointer",
    userSelect: "none",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  empty: css({
    display: "block",
    width: "1.25rem",
    height: "1.25rem",
    color: theme.quiet,
  }),
  full: css({
    position: "absolute",
    inset: "0",
    margin: "auto",
    display: "block",
    width: "1.25rem",
    height: "1.25rem",
    color: theme.accent,
    fill: "currentColor",
    // Up to the value held, or the one the pointer is over.
    opacity: { base: "0", [item.parent("[data-filled]")]: "1" },
    // The star the value fills by half: only its first half is drawn filled.
    clipPath: { [item.parent("[data-half]")]: "inset(0 50% 0 0)" },
    transitionProperty: "opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  hint: css({
    margin: "0",
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    fontVariantNumeric: "tabular-nums",
  }),
}
