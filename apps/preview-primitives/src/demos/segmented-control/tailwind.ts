export default {
  root: "relative inline-flex rounded-[0.625rem] bg-raised p-1",
  indicator:
    "absolute top-(--checked-item-top) left-(--checked-item-left) h-(--checked-item-height) w-(--checked-item-width) rounded-md border border-line bg-surface transition-[left,width] duration-200 ease-out data-[activation-direction=none]:transition-none",
  item: "relative inline-flex h-7 cursor-pointer items-center rounded-md border border-transparent px-3 font-medium text-quiet transition-[color] duration-150 ease-out select-none hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:text-ink",
}
