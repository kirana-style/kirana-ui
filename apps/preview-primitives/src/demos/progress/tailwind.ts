export default {
  frame: "grid w-64 gap-4",
  root: "grid grid-cols-[1fr_auto] gap-y-2",
  label: "font-medium text-ink",
  value: "text-quiet tabular-nums",
  // The track clips the fill, so a short one keeps the track's round ends.
  track: "col-span-full h-1.5 overflow-hidden rounded-full bg-line",
  // Its width is the value's share of the range: the component writes it, and it moves there.
  indicator:
    "h-full rounded-full bg-accent transition-[width] duration-200 ease-out",
  // The secondary button.
  button:
    "m-0 inline-flex h-9 cursor-pointer items-center justify-center justify-self-start rounded-[0.625rem] border border-line bg-surface px-3.5 font-medium whitespace-nowrap text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line",
}
