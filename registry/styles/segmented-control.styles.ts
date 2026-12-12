/**
 * Segmented Control, in every style: one value chosen from a few, on Kirana Primitives' Segmented
 * Control, a radio group whose indicator carries the chosen item's place and size. The registry's
 * own component in shadcn/ui's language, drawn as Tabs' default list: the track is `tabs.list` and
 * `tabs.listDefault`, each item `tabs.trigger`, so the corners, paddings, type and colours follow
 * every style as Tabs' do.
 *
 * The chosen surface is Tabs' chosen trigger's in each style (the inset background, its edge in
 * dark, Nova's and Vega's raised shadow), drawn by the indicator, which slides to a new choice. The
 * primitive measures the indicator in the page, so a server's page has none to draw: until the
 * choice first moves, the chosen item draws the same surface itself and the indicator is hidden,
 * and the page reads the same before and after its JavaScript runs.
 *
 * The sizes are the track's height one step under or two steps over each style's Tabs list
 * (`data-size`, which the root and every item write); a small control's text is `text-xs`. An
 * item's side padding is Tabs' own at every size, an icon's side drawn in as a tab's is.
 */
import { css, relation } from "@kirana-style/core"

import { axes } from "../core/axes"
import {
  duration,
  easing,
  fontSize,
  lineHeight,
  shadow,
  space,
} from "../core/scales"
import { segmentedControlState, when } from "../core/states"
import { alpha, radius, surface, theme } from "../core/tokens"

const { nova, vega, lyra, maia, mira, luma, rhea, sera } = axes.style

const SM = '[data-size="sm"]'
const LG = '[data-size="lg"]'

/** The control, read by its items and its indicator for whether the choice has moved. */
export const segmentedControlScope = relation("segmented-control")

const { item } = segmentedControlState
const UNMOVED = segmentedControlScope.within(
  segmentedControlState.root.unmoved.kirana
)
const DISABLED = segmentedControlScope.within(
  segmentedControlState.root.disabled.kirana
)

/** The focus ring Tabs' trigger draws: `focus-visible:ring-[3px] ring-ring/50`. */
const RING = `0 0 0 3px ${alpha.ring50}`
/** Nova's and Vega's chosen item is raised, as Tabs' chosen trigger in a default list. */
const RAISED = {
  ":focus-visible": {
    base: RING,
    [UNMOVED]: when(item.checked, `${RING}, ${shadow.sm}`),
  },
  [UNMOVED]: when(item.checked, shadow.sm),
}

export const segmentedControl = {
  // Over `tabs.list` and `tabs.listDefault`: what the indicator is placed against, and a row whose
  // height follows the size.
  root: css(segmentedControlScope.anchor, {
    position: "relative",
    height: {
      [SM]: space[7],
      [LG]: space[10],
      [vega]: { [SM]: space[8], [LG]: space[11] },
      [maia]: { [SM]: space[8], [LG]: space[11] },
      [luma]: { [SM]: space[8], [LG]: space[11] },
      [sera]: { [SM]: space[9], [LG]: space[12] },
    },
  }),

  // The chosen surface, at the chosen item's place and size, its corners Tabs' trigger's. First
  // among the root's children, under the items, which are positioned.
  indicator: css({
    position: "absolute",
    top: "var(--checked-item-top)",
    left: "var(--checked-item-left)",
    width: "var(--checked-item-width)",
    height: "var(--checked-item-height)",
    visibility: { [UNMOVED]: "hidden" },
    opacity: { [DISABLED]: 0.5 },
    borderWidth: "1px",
    borderStyle: "solid",
    // The edge shows in dark; Luma's and Rhea's never show.
    borderColor: {
      base: surface.tabActiveBorder,
      [luma]: "transparent",
      [rhea]: "transparent",
    },
    // `background` in light, `input/30` in dark.
    backgroundColor: surface.outlineBackground,
    borderRadius: {
      [nova]: radius.md,
      [vega]: radius.md,
      [lyra]: "0",
      [maia]: radius.xl,
      [mira]: radius.md,
      [luma]: radius.full,
      [rhea]: radius["2xl"],
    },
    boxShadow: { [nova]: shadow.sm, [vega]: shadow.sm },
    transitionProperty: {
      base: "left, width",
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    transitionDuration: duration[200],
    transitionTimingFunction: easing.inOut,
  }),

  // Over `tabs.trigger`: the chosen item's text, its surface until the choice first moves, and the
  // sizes' text.
  item: css({
    userSelect: "none",
    color: when(item.checked, theme.foreground),
    borderColor: {
      [UNMOVED]: when(item.checked, surface.tabActiveBorder),
      [luma]: { [UNMOVED]: when(item.checked, "transparent") },
      [rhea]: { [UNMOVED]: when(item.checked, "transparent") },
    },
    backgroundColor: {
      [UNMOVED]: when(item.checked, surface.outlineBackground),
    },
    boxShadow: { [nova]: RAISED, [vega]: RAISED },
    // The surface passes to the indicator at once, and only the text's colour fades.
    transitionProperty: "color",
    fontSize: { [SM]: fontSize.xs },
    lineHeight: { [SM]: lineHeight.xs },
  }),
}
