import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  root: css({ display: "grid", gap: "0.5rem", width: "16rem" }),
  header: css({ display: "flex", justifyContent: "space-between" }),
  label: css({ color: theme.ink, fontWeight: "500" }),
  value: css({ color: theme.quiet, fontVariantNumeric: "tabular-nums" }),
  // What a pointer presses and drags on: as tall as the thumb, so it is easy to hit.
  control: css({
    display: "flex",
    height: "1rem",
    alignItems: "center",
    cursor: "pointer",
  }),
  track: css({
    position: "relative",
    height: "0.375rem",
    flexGrow: "1",
    borderRadius: "9999px",
    backgroundColor: theme.line,
  }),
  // Its place and length are the component's to write.
  indicator: css({ borderRadius: "9999px", backgroundColor: theme.accent }),
  // It floats over the track: the shadow of what floats. Its rim is quiet, not a hairline, so by
  // night it still shows on the track. Its place is the component's to write.
  thumb: css({
    width: "1rem",
    height: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.quiet,
    borderRadius: "9999px",
    backgroundColor: theme.surface,
    boxShadow: theme.shadow,
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
}
