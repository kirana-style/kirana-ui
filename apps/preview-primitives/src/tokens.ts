import { defineTokens } from "@kirana-style/core"

/** The values the Kirana examples share: the same ones `theme.css` gives the other two. */
export const theme = defineTokens("theme", {
  surface: "light-dark(oklch(0.995 0.001 270), oklch(0.19 0.006 270))",
  raised: "light-dark(oklch(0.965 0.002 270), oklch(0.245 0.006 270))",
  ink: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  quiet: "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))",
  line: "light-dark(oklch(0.905 0.003 270), oklch(0.3 0.006 270))",
  accent: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  onAccent: "light-dark(oklch(0.995 0.001 270), oklch(0.19 0.006 270))",
  ring: "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))",
  danger: "light-dark(oklch(0.53 0.2 25), oklch(0.72 0.17 22))",
  /** What floats over the page (a popup, a menu, a dialog): a soft neutral fall. */
  shadow:
    "0 1px 2px light-dark(oklch(0.2 0.01 270 / 0.06), oklch(0 0 0 / 0.3)), 0 12px 32px -8px light-dark(oklch(0.2 0.01 270 / 0.2), oklch(0 0 0 / 0.55))",
})
