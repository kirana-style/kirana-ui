export default {
  stack: "grid justify-items-start gap-3",
  // A quiet table: a header, hairlines between the rows, figures that keep their width.
  root: "border-collapse text-ink tabular-nums select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  // A hairline between the rows, none under the last; filled under the pointer, and chosen.
  row: "border-b border-line last:border-b-0 hover:bg-raised data-selected:bg-raised",
  // A header a press sorts by darkens under the pointer, and the column sorted by is ink.
  column:
    "h-9 border-b border-line px-3 py-0 text-start text-[0.8125rem] font-medium text-quiet transition-[color] duration-150 ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-sort-direction:text-ink data-sortable:cursor-pointer data-sortable:hover:text-ink",
  heading: "inline-flex items-center gap-1",
  icon: "block shrink-0",
  cell: "h-10 px-3 py-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  // A checkbox: a key's corner would make it a circle.
  box: "m-0 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line bg-surface p-0 align-middle text-on-accent transition-[background-color,border-color] duration-150 ease-out hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-accent data-checked:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50 data-indeterminate:border-accent data-indeterminate:bg-accent",
  hint: "m-0 text-[0.8125rem]/5 text-quiet tabular-nums",
}
