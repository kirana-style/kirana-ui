export default {
  // A label over its control, a hint under it.
  field: "grid justify-items-start gap-2",
  label: "font-medium text-ink",
  root: "flex",
  // An item is a small key holding its star; the filled star is drawn over the empty one.
  star: "group relative inline-flex size-7 cursor-pointer items-center justify-center rounded-lg select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  empty: "block size-5 text-quiet",
  // Up to the value held, or the one the pointer is over; by half, only its first half.
  full: "absolute inset-0 m-auto block size-5 fill-current text-accent opacity-0 transition-[opacity] duration-150 ease-out group-data-filled:opacity-100 group-data-half:[clip-path:inset(0_50%_0_0)]",
  hint: "m-0 text-[0.8125rem]/5 text-quiet tabular-nums",
}
