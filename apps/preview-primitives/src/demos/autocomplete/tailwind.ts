export default {
  // A label over its field, 0.5rem apart.
  label: "flex w-64 flex-col gap-2 font-medium text-ink",
  input:
    "m-0 h-9 w-full rounded-[0.625rem] border border-line bg-surface px-3.5 font-normal text-ink transition-[border-color] duration-150 ease-out placeholder:text-quiet placeholder:opacity-100 hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  // As wide as the input, as tall as there is room for, up to 14rem.
  popup:
    "max-h-[min(var(--available-height),14rem)] w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-[0.875rem] border border-line bg-surface p-1 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin] data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 outline-none select-none data-highlighted:bg-raised",
  // Shaped as a row, quiet.
  empty: "flex h-8 items-center px-2.5 text-quiet",
}
