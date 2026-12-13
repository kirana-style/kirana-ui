import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A setting's row: its name, and the switch at the end.
  label: css({
    display: "flex",
    width: "14rem",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.625rem",
    color: theme.ink,
    fontWeight: "500",
    cursor: "pointer",
  }),
  switch: css({
    display: "inline-flex",
    width: "2.25rem",
    height: "1.25rem",
    flexShrink: "0",
    padding: "0.125rem",
    borderRadius: "9999px",
    backgroundColor: { base: theme.line, "[data-checked]": theme.accent },
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // A pill in a pill: 0.125rem in, round in both. Quiet while off, so it reads on the track.
  thumb: css({
    width: "1rem",
    height: "1rem",
    borderRadius: "9999px",
    backgroundColor: { base: theme.quiet, "[data-checked]": theme.surface },
    // As far as the track is wider than the thumb and its padding.
    translate: { "[data-checked]": "1rem 0" },
    transitionProperty: "translate, background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
