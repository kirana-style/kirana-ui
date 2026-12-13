export default {
  group: "flex h-32 w-80 rounded-[0.875rem] border border-line",
  // Its share of the group is the component's to write.
  panel: "flex min-w-0 items-center justify-center overflow-hidden text-quiet",
  // Wide enough to take hold of: a hairline, and a grip on it in the handle's colour.
  handle:
    "relative flex w-3 shrink-0 cursor-col-resize touch-none items-center justify-center text-quiet transition-[color] duration-150 ease-out before:absolute before:inset-y-0 before:left-[calc(50%-0.5px)] before:w-px before:bg-line after:h-6 after:w-1 after:rounded-full after:bg-current hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-dragging:text-ink",
}
