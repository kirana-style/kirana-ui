import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  root: css({
    display: "grid",
    gridTemplateColumns: "1fr auto",
    rowGap: "0.5rem",
    width: "16rem",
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
  // Its width is the value's share of the range: the component writes it.
  indicator: css({
    height: "100%",
    borderRadius: "9999px",
    backgroundColor: theme.accent,
  }),
}
