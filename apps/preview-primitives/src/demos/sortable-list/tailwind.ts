export default {
  list: "flex w-64 flex-col gap-2 text-ink",
  // A key-sized card: its handle sits 0.25rem in, so its corner is 0.625rem less 0.25rem. Picked
  // up, it floats over the others, which glide to make room.
  item: "flex h-9 [translate:var(--sortable-list-item-offset-x,0)_var(--sortable-list-item-offset-y,0)] items-center gap-2 rounded-[0.625rem] border border-line bg-surface ps-1 pe-3.5 transition-none duration-150 ease-out select-none data-dragging:z-1 data-dragging:shadow-float [[data-dragging]>&:not([data-dragging])]:transition-[translate]",
  handle:
    "m-0 inline-flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet transition-[background-color,color] duration-150 ease-out hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-dragging:cursor-grabbing data-dragging:bg-raised data-dragging:text-ink",
  status: "sr-only",
}
