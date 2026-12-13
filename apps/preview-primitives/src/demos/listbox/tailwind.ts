export default {
  // A box that holds the rows, 0.25rem in.
  root: "m-0 flex w-48 flex-col rounded-[0.875rem] border border-line bg-surface p-1 text-ink",
  // The box's corner less its padding; the ring of the row with focus stays inside it.
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-disabled:pointer-events-none data-disabled:text-quiet data-highlighted:bg-raised data-selected:font-medium",
  indicator: "ms-auto flex",
}
