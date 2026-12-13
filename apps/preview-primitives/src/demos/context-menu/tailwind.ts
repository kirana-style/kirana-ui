export default {
  // The area a right click opens the menu in: a box, its edge dashed.
  area: "flex h-32 w-64 flex-col items-center justify-center gap-1 rounded-[0.875rem] border border-dashed border-line font-medium text-ink transition-[background-color] duration-150 ease-out select-none data-popup-open:bg-raised",
  hint: "text-[0.8125rem]/5 font-normal text-quiet",
  popup:
    "min-w-48 origin-(--transform-origin) rounded-[0.875rem] border border-line bg-surface p-1 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 outline-none select-none data-highlighted:bg-raised",
  separator: "-mx-1 my-1 h-px bg-line",
}
