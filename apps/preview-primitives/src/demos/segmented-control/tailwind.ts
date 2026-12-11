export default {
  root: "relative flex rounded-lg bg-raised p-1",
  indicator:
    "absolute top-(--checked-item-top) left-(--checked-item-left) h-(--checked-item-height) w-(--checked-item-width) rounded-md border border-line bg-surface transition-[left,width] duration-200 ease-[ease] data-[activation-direction=none]:transition-none",
  item: "relative cursor-pointer rounded-md px-3 py-1 font-medium text-quiet select-none hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-checked:text-ink",
}
