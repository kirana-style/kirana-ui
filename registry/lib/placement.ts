/**
 * Where a popup sits against its trigger. shadcn/ui's popups take Base UI's `side`, `align` and
 * offsets on their content; Ark UI takes Zag's `positioning` on its root. The Vue, Svelte and Solid
 * contents take Base UI's props, and their root places the popup with `positioning()`. Reka UI's
 * contents take Radix's `side`, which has no logical sides (`physicalSide()`).
 */
export type Side =
  | "top"
  | "right"
  | "bottom"
  | "left"
  | "inline-start"
  | "inline-end"
export type Align = "start" | "center" | "end"

export type PlacementProps = {
  side?: Side | undefined
  align?: Align | undefined
  sideOffset?: number | undefined
  alignOffset?: number | undefined
}

type Physical = "top" | "right" | "bottom" | "left"

/** The physical side for Base UI's `side`: `rtl` turns the logical sides. */
export function physicalSide(side: Side = "bottom", rtl = false): Physical {
  if (side === "inline-start") return rtl ? "right" : "left"
  if (side === "inline-end") return rtl ? "left" : "right"
  return side
}

/**
 * Zag's positioning for Base UI's placement. `arrow` is the size of the popup's arrow: Zag adds half
 * of it to the gap, which Base UI measures without it. `rtl` turns the logical sides.
 */
export function positioning(
  {
    side = "bottom",
    align = "center",
    sideOffset = 0,
    alignOffset = 0,
  }: PlacementProps,
  {
    arrow = 0,
    rtl = false,
  }: { arrow?: number | undefined; rtl?: boolean | undefined } = {}
) {
  const physical = physicalSide(side, rtl)
  return {
    placement:
      align === "center"
        ? physical
        : (`${physical}-${align}` as `${Physical}-${"start" | "end"}`),
    gutter: sideOffset - arrow / 2,
    // Along the alignment, as Base UI's: at the end, or turned there for want of room, it moves the
    // popup the other way, where Zag's `offset.crossAxis` keeps its sign. Left out when there is
    // none: Zag reads any `shift` over a caller's own `offset.crossAxis`.
    ...(alignOffset === 0 ? {} : { shift: alignOffset }),
  }
}

/**
 * Zag's positioning for a popup opened at the pointer, a context menu, as Base UI places its own:
 * it keeps its side and moves back over the pointer where that side has no room, turns only its
 * alignment, and stays 5px off the viewport's edges. Its arrow padding is none, since Zag moves an
 * aligned popup that far past a point it opens at, arrow or not. Zag also holds the popup's edge at
 * the point, so an `alignOffset` that would leave a gap there places nothing.
 */
export function pointPositioning(
  placement: PlacementProps,
  options: { rtl?: boolean | undefined } = {}
) {
  const { align = "center" } = placement
  const turned = align === "start" ? "end" : "start"
  const side = physicalSide(placement.side, options.rtl)
  return {
    ...positioning(placement, options),
    flip:
      align === "center"
        ? false
        : [`${side}-${turned}` as `${Physical}-${"start" | "end"}`],
    overlap: true,
    arrowPadding: 0,
    overflowPadding: 5,
  }
}
