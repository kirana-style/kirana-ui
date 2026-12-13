export default {
  // A key that holds the menus' triggers, 0.25rem in.
  bar: "inline-flex rounded-[0.625rem] border border-line bg-surface p-1",
  // The bar's corner less its padding: concentric with it.
  trigger:
    "m-0 inline-flex h-7 cursor-pointer items-center rounded-md border border-transparent bg-transparent px-3 font-medium text-ink transition-[background-color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-raised data-popup-open:bg-raised",
  popup:
    "min-w-48 origin-(--transform-origin) rounded-[0.875rem] border border-line bg-surface p-1 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  item: "flex h-8 cursor-default items-center gap-2 rounded-[0.625rem] ps-2.5 pe-2 outline-none select-none data-highlighted:bg-raised",
  check: "ms-auto flex",
  separator: "-mx-1 my-1 h-px bg-line",
}
