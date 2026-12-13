import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/**
 * The thumbs: their place is the component's to write, their fill the colour under them. A rim of
 * the surface and a quiet hairline keep them seen on any colour; they float.
 */
const thumb = {
  width: "1rem",
  height: "1rem",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: theme.surface,
  borderRadius: "9999px",
  backgroundColor: "var(--color)",
  boxShadow: `0 0 0 1px ${theme.quiet}, ${theme.shadow}`,
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

export default {
  root: css({ display: "inline-flex" }),
  // A key showing the colour: its swatch 0.25rem in, at 0.625rem less 0.25rem.
  trigger: css({
    display: "flex",
    height: "2.25rem",
    alignItems: "center",
    gap: "0.5rem",
    margin: "0",
    paddingBlock: "0",
    paddingInlineStart: "0.25rem",
    paddingInlineEnd: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    // Pressed, and while its picker is open.
    backgroundColor: {
      base: theme.surface,
      ":hover": theme.raised,
      ":active": theme.raised,
      "[data-popup-open]": theme.raised,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "500",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  // Painted with the colour the picker writes on it.
  swatch: css({
    display: "block",
    width: "1.75rem",
    height: "1.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.375rem",
    backgroundColor: "var(--color)",
  }),
  value: css({ fontVariantNumeric: "tabular-nums" }),
  // A popover: 1rem of padding, so what is inside keeps its own corners.
  popup: css({
    display: "flex",
    width: "16rem",
    flexDirection: "column",
    gap: "0.75rem",
    padding: "1rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    outlineStyle: "none",
    transformOrigin: "var(--transform-origin)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // Saturation across and brightness up, over the hue the picker writes: white to the hue, then
  // black from the bottom.
  area: css({
    position: "relative",
    height: "8rem",
    borderRadius: "0.625rem",
    backgroundImage:
      "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, var(--hue-color))",
    cursor: "crosshair",
  }),
  areaThumb: css(thumb),
  // What a pointer presses and drags on: taller than the track, so it is easy to hit.
  slider: css({
    display: "flex",
    height: "1rem",
    alignItems: "center",
    cursor: "pointer",
  }),
  // Every hue, from red round to red.
  track: css({
    position: "relative",
    width: "100%",
    height: "0.75rem",
    borderRadius: "9999px",
    backgroundImage:
      "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
  }),
  sliderThumb: css(thumb),
  label: css({ display: "flex", alignItems: "center", gap: "0.75rem" }),
  labelText: css({ color: theme.ink, fontWeight: "500" }),
  input: css({
    width: "100%",
    minWidth: "0",
    height: "2.25rem",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.line, ":hover": theme.quiet },
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontVariantNumeric: "tabular-nums",
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
}
