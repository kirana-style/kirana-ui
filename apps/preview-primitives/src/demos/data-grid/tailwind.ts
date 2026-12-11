export default {
  stack: "grid justify-items-start gap-2",
  root: "border-collapse text-ink select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  row: "data-selected:bg-raised",
  column:
    "border-b border-line px-3 py-2 text-start font-medium text-quiet focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-sort-direction:text-ink data-sortable:cursor-pointer data-sortable:hover:bg-raised",
  heading: "inline-flex items-center gap-1",
  icon: "block shrink-0",
  cell: "border-b border-line px-3 py-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  box: "flex size-5 cursor-pointer items-center justify-center rounded-md border border-line bg-surface p-0 text-[0.75rem] leading-none text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-accent data-checked:bg-accent data-indeterminate:border-accent data-indeterminate:bg-accent",
  hint: "m-0 text-quiet",
}
