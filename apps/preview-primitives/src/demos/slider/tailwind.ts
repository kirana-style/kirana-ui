export default {
  root: "grid w-64 gap-2",
  header: "flex justify-between",
  label: "font-medium text-ink",
  value: "text-quiet tabular-nums",
  // What a pointer presses and drags on: as tall as the thumb, so it is easy to hit.
  control: "flex h-4 cursor-pointer items-center",
  track: "relative h-1.5 grow rounded-full bg-line",
  // Its place and length are the component's to write.
  indicator: "rounded-full bg-accent",
  // It floats over the track: the shadow of what floats. Its rim is quiet, not a hairline, so by
  // night it still shows on the track. Its place is the component's to write.
  thumb:
    "size-4 rounded-full border border-quiet bg-surface shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
}
