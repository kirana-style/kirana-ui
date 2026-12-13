import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  frame: css({ display: "grid", gap: "1rem", width: "16rem" }),
  root: css({
    display: "grid",
    gridTemplateColumns: "1fr auto",
    rowGap: "0.5rem",
  }),
  label: css({ color: theme.ink, fontWeight: "500" }),
  value: css({ color: theme.quiet, fontVariantNumeric: "tabular-nums" }),
  // The track clips the fill, so a short one keeps the track's round ends.
  track: css({
    gridColumnStart: "1",
    gridColumnEnd: "-1",
    height: "0.375rem",
    overflow: "hidden",
    borderRadius: "9999px",
    backgroundColor: theme.line,
  }),
  // Its width is the value's share of the range: the component writes it, and it moves there.
  indicator: css({
    height: "100%",
    borderRadius: "9999px",
    backgroundColor: theme.accent,
    transitionProperty: "width",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // The secondary button.
  button: css({
    display: "inline-flex",
    height: "2.25rem",
    alignItems: "center",
    justifyContent: "center",
    justifySelf: "start",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.875rem",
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
    whiteSpace: "nowrap",
    cursor: "pointer",
    transitionProperty: "background-color, border-color, opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
}
