export default {
  // The field's box, round the input and its button.
  control:
    "flex h-9 w-56 items-center gap-2 rounded-[0.625rem] border border-line bg-surface ps-3.5 pe-1 transition-[border-color] duration-150 ease-out focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:border-quiet",
  // Bare: the box round it is the field.
  input:
    "m-0 h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-ink outline-none placeholder:text-quiet placeholder:opacity-100",
  // 0.25rem in: the box's corner less that gap.
  trigger:
    "m-0 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet transition-[background-color,color] duration-150 ease-out hover:bg-raised hover:text-ink data-popup-open:bg-raised data-popup-open:text-ink",
  // As wide as the box, as tall as there is room for, up to 14rem.
  popup:
    "max-h-[min(var(--available-height),14rem)] min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-[0.875rem] border border-line bg-surface p-1 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin] data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 outline-none select-none data-highlighted:bg-raised data-selected:font-medium",
  check: "ms-auto flex",
  // Shaped as a row, quiet.
  empty: "flex h-8 items-center px-2.5 text-quiet",
}
