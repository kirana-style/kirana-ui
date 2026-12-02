/**
 * Message Scroller, in every style: shadcn/ui's `bases/base/ui/message-scroller.tsx` and
 * `bases/aria/ui/message-scroller.tsx` over `@shadcn/react/message-scroller`, with the
 * `cn-message-scroller*` rules of its style files (MIT). Only the content's gap differs by style.
 *
 * The scroll button is a Button the part renders, sliding in from the edge it scrolls to while
 * there is more to scroll (`data-active`). On the Kirana Primitives bases it is over Kirana Primitives'
 * message scroller.
 */
import { css, select } from "@kirana-style/core"

import { axes } from "../core/axes"
import { duration, space } from "../core/scales"
import { theme } from "../core/tokens"
import { scrollFadeB } from "./scroll-fade.styles"

const { vega, maia, luma, rhea, sera } = axes.style

/*
 * The button's state: shadcn/ui's library writes `data-active="true"|"false"` and
 * `data-direction="end"|"start"` (as React's Kirana Primitives part does too, over its primitive), and
 * Kirana Primitives' button writes `data-active` present (`""`) or absent and
 * `data-direction="bottom"|"top"`, which the other frameworks' Kirana Primitives parts leave as they are.
 * `@kirana-style/states/kirana-ui` does not name these yet (KF-161), so they are written out here,
 * one key per value so that Kirana sees which exclude each other: idle is the base value, active
 * each vocabulary's key over it, and a direction each vocabulary's key.
 */
const ON = '[data-active="true"]'
const ON_KIRANA = '[data-active=""]'
const END = '[data-direction="end"]'
const END_KIRANA = '[data-direction="bottom"]'
const START = '[data-direction="start"]'
const START_KIRANA = '[data-direction="top"]'

/**
 * Its slide: centred on the scroller, off its edge while idle, and pressed in 1px as Button is
 * (`active:translate-y-px`, which Tailwind composes with the centring and Kirana would not: the
 * Button's own pressed `translate` would drop the `-50%`, and the button jump sideways).
 */
const shown = (x: string) => ({ base: `${x} 0`, ":active": `${x} 1px` })
const off = (x: string, edge: string) => ({
  base: `${x} ${edge}`,
  [ON]: shown(x),
  [ON_KIRANA]: shown(x),
})
const slide = (x: string) => ({
  base: `${x} 0`,
  [END]: off(x, "100%"),
  [END_KIRANA]: off(x, "100%"),
  [START]: off(x, "-100%"),
  [START_KIRANA]: off(x, "-100%"),
})

export const messageScroller = {
  // cn-message-scroller
  root: css({
    position: "relative",
    display: "flex",
    width: "100%",
    height: "100%",
    minHeight: "0",
    flexDirection: "column",
    overflow: "hidden",
  }),
  // cn-message-scroller-viewport
  viewport: css(scrollFadeB, {
    width: "100%",
    height: "100%",
    minHeight: "0",
    minWidth: "0",
    scrollbarWidth: "thin",
    scrollbarGutter: "stable",
    scrollbarColor: { "[data-autoscrolling]": "transparent transparent" },
    overflowY: "auto",
    overscrollBehavior: "contain",
    contain: "content",
    visibility: { "[data-pending-scroll]": "hidden" },
  }),
  // cn-message-scroller-content
  content: css({
    display: "flex",
    height: "max-content",
    minHeight: "100%",
    flexDirection: "column",
    gap: {
      base: space[6],
      [vega]: space[8],
      [maia]: space[8],
      [luma]: space[8],
      [rhea]: space[8],
      [sera]: space[8],
    },
  }),
  // cn-message-scroller-item
  item: css({
    minWidth: "0",
    flexShrink: 0,
    containIntrinsicSize: "auto 10rem",
    contentVisibility: "auto",
  }),
  // cn-message-scroller-button, over the Button it renders.
  button: css({
    position: "absolute",
    insetInlineStart: "50%",
    translate: { "*": null, ...slide("-50%"), ":dir(rtl)": slide("50%") },
    scale: { base: "0.95", [ON]: "1", [ON_KIRANA]: "1" },
    opacity: { base: 0, [ON]: 1, [ON_KIRANA]: 1 },
    pointerEvents: { base: "none", [ON]: "auto", [ON_KIRANA]: "auto" },
    bottom: { [END]: space[4], [END_KIRANA]: space[4] },
    top: { [START]: space[4], [START_KIRANA]: space[4] },
    borderColor: { "*": null, base: theme.border },
    backgroundColor: {
      "*": null,
      base: theme.background,
      ":hover": theme.muted,
    },
    color: { "*": null, base: theme.foreground, ":hover": theme.foreground },
    transitionProperty: { "*": null, base: "translate, scale, opacity" },
    transitionDuration: {
      "*": null,
      base: "400ms",
      [ON]: duration[200],
      [ON_KIRANA]: duration[200],
    },
    transitionTimingFunction: {
      "*": null,
      base: "cubic-bezier(0.7, 0, 0.84, 0)",
      [ON]: "cubic-bezier(0.23, 1, 0.32, 1)",
      [ON_KIRANA]: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
    // `data-[direction=start]:[&_svg]:rotate-180`: the arrow points up.
    [select.descendant("svg")]: {
      rotate: { [START]: "180deg", [START_KIRANA]: "180deg" },
    },
  }),
}
