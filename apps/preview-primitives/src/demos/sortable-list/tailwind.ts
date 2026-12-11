export default {
  list: "flex w-56 flex-col gap-2 text-ink",
  item: "flex [translate:var(--sortable-list-item-offset-x,0)_var(--sortable-list-item-offset-y,0)] items-center gap-2 rounded-lg border border-line bg-surface py-1 ps-1 pe-3 transition-none duration-150 ease-[ease] select-none data-dragging:z-1 data-dragging:border-quiet data-dragging:bg-raised [[data-dragging]>&:not([data-dragging])]:transition-[translate]",
  handle:
    "m-0 flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring data-dragging:cursor-grabbing data-dragging:text-ink",
  status: "sr-only",
}
