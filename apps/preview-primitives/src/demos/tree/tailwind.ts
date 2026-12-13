export default {
  // A panel of rows 0.25rem in, so their corner is 0.875rem less 0.25rem.
  root: "w-64 rounded-[0.875rem] border border-line bg-surface p-1 text-ink",
  // A node takes the focus; it holds its row and, for a folder, its files. Its row shows it.
  item: "outline-none",
  // Under the pointer, the node the keys are on, and the chosen one, which is set at 500.
  row: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 transition-[background-color] duration-150 ease-out select-none hover:bg-raised data-highlighted:bg-raised data-selected:bg-raised data-selected:font-medium [[role=treeitem]:focus-visible>&]:outline-2 [[role=treeitem]:focus-visible>&]:-outline-offset-2 [[role=treeitem]:focus-visible>&]:outline-ring",
  // Turns to point down while its folder is open.
  indicator:
    "flex text-quiet transition-[rotate] duration-150 ease-out data-open:rotate-90",
  file: "block shrink-0 text-quiet",
  text: "truncate",
  // The files in a folder, set in under it so their icons stand under its name.
  group:
    "h-(--tree-group-height) overflow-hidden ps-6 transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0",
}
