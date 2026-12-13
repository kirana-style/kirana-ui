export default {
  root: "flex w-72 flex-col gap-3",
  // It holds the trigger 1.5rem in, so the trigger keeps its own corner. Files dragged over it
  // light it up.
  dropzone:
    "flex cursor-pointer flex-col items-center gap-3 rounded-[0.875rem] border border-dashed border-line bg-surface px-4 py-6 text-ink transition-[background-color,border-color] duration-150 ease-out hover:border-quiet data-dragging:border-quiet data-dragging:bg-raised",
  hint: "text-quiet",
  // The secondary button.
  trigger:
    "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-line bg-surface px-3.5 font-medium whitespace-nowrap text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
  list: "m-0 flex list-none flex-col gap-2 p-0 empty:hidden",
  // A file is a field's box: its button sits 0.25rem in, at 0.625rem less 0.25rem.
  item: "flex h-9 items-center gap-2 rounded-[0.625rem] border border-line bg-surface ps-3.5 pe-1 text-ink",
  name: "min-w-0 flex-1 truncate font-medium",
  size: "text-[0.8125rem] text-quiet tabular-nums",
  remove:
    "m-0 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet transition-[background-color,color] duration-150 ease-out hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
}
