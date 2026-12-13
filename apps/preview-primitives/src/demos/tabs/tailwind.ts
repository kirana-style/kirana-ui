export default {
  root: "w-80",
  // A segmented control: a key, its tabs 0.25rem in at 0.625rem less 0.25rem.
  list: "relative flex rounded-[0.625rem] bg-raised p-1",
  // Over the indicator, which is drawn after them.
  tab: "relative z-1 m-0 h-7 flex-1 cursor-pointer rounded-md border-0 bg-transparent px-3 font-medium text-quiet transition-[color] duration-150 ease-out hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-active:text-ink data-disabled:pointer-events-none data-disabled:opacity-50",
  // The chosen piece, under the active tab: the part carries that tab's place and size.
  indicator:
    "absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-md border border-line bg-surface transition-[left,width] duration-200 ease-out",
  panel:
    "mt-2 rounded-[0.875rem] border border-line p-4 text-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
}
