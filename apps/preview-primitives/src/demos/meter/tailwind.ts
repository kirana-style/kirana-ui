export default {
  root: "grid w-64 grid-cols-[1fr_auto] gap-y-2",
  label: "font-medium text-ink",
  value: "text-quiet tabular-nums",
  // The track clips the fill, so a short one keeps the track's round ends.
  track: "col-span-full h-1.5 overflow-hidden rounded-full bg-line",
  // Its width is the value's share of the range: the component writes it.
  indicator: "h-full rounded-full bg-accent",
}
