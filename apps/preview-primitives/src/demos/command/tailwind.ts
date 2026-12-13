export default {
  // A box that holds the input, the list and a line of status.
  root: "w-64 overflow-hidden rounded-[0.875rem] border border-line bg-surface text-ink",
  // The root's corners, less its border: the focus ring follows them, inside the edge.
  input:
    "m-0 block h-11 w-full rounded-none rounded-t-[calc(0.875rem-1px)] border-0 border-b border-line bg-transparent px-3.5 text-ink placeholder:text-quiet placeholder:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  list: "max-h-64 overflow-y-auto p-1 [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]",
  heading: "px-2.5 pt-2 pb-1 text-[0.8125rem]/5 font-medium text-quiet",
  // The root's corner less the list's padding: concentric with it.
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 select-none data-disabled:pointer-events-none data-disabled:text-quiet data-highlighted:bg-raised",
  separator: "-mx-1 my-1 h-px bg-line",
  // Shaped as a row, quiet.
  empty: "flex h-8 items-center justify-center text-quiet",
  status:
    "m-0 border-0 border-t border-line px-3.5 py-2 text-[0.8125rem]/5 text-quiet",
}
