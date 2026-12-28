/**
 * The box of an element shown in the top layer for what is inside it (`lib/above-modals.ts`): none.
 * The browser draws a popover as a bordered, padded box in the middle of the page, in the system's
 * colours; what is inside keeps the page's, and its own fixed position.
 */
import { css } from "@kirana-style/core"

export const aboveModals = css({
  inset: "auto",
  width: 0,
  height: 0,
  margin: 0,
  padding: 0,
  borderWidth: 0,
  overflow: "visible",
  backgroundColor: "transparent",
  color: "inherit",
})
