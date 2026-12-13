export default {
  root: "flex flex-col gap-3",
  option:
    "flex cursor-pointer items-center gap-2.5 font-medium text-ink select-none",
  item: "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-on-accent transition-[background-color,border-color] duration-150 ease-out hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-accent data-checked:bg-accent",
  indicator:
    "size-2 rounded-full bg-current transition-[scale] duration-150 ease-out data-ending-style:scale-0 data-starting-style:scale-0",
}
