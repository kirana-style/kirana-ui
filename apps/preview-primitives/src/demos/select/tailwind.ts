export default {
  trigger:
    "flex h-9 w-48 cursor-pointer items-center justify-between gap-2 rounded-[0.625rem] border border-line bg-surface ps-3.5 pe-3 text-ink transition-[background-color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-raised data-popup-open:bg-raised",
  value: "data-placeholder:text-quiet",
  icon: "block shrink-0 text-quiet",
  popup:
    "max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-[0.875rem] border border-line bg-surface p-1 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin] data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 outline-none select-none data-disabled:pointer-events-none data-disabled:text-quiet data-highlighted:bg-raised data-selected:font-medium",
  indicator: "ms-auto flex text-ink",
}
