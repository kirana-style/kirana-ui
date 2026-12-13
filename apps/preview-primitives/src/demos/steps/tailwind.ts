const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

// Back is the secondary button, Next the primary; Back is disabled on the first step, Next once
// every step is done.
const key = `m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border px-3.5 font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out data-disabled:pointer-events-none data-disabled:opacity-50 ${ring}`

export default {
  root: "grid w-96 gap-4",
  list: "flex items-center gap-2",
  // Every step but the last shares the room left, for its line to the next.
  item: "flex flex-1 items-center gap-2 last:flex-none",
  // A pill: its mark sits 0.25rem in, a circle in a circle. A step still to come cannot be gone to
  // yet.
  trigger: `m-0 flex cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent py-1 ps-1 pe-3 font-medium whitespace-nowrap text-quiet transition-[background-color] duration-150 ease-out hover:bg-raised data-complete:text-ink data-current:text-ink data-disabled:pointer-events-none ${ring}`,
  indicator:
    "flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[0.8125rem]/5 tabular-nums data-complete:border-accent data-complete:bg-accent data-complete:text-on-accent data-current:border-accent",
  tick: "block",
  // The line to the next step, filled once this one is done.
  separator: "h-px grow bg-line data-complete:bg-accent",
  content: `rounded-[0.875rem] border border-line p-4 text-quiet ${ring}`,
  controls: "flex justify-between",
  back: `${key} border-line bg-surface text-ink hover:bg-raised active:bg-line`,
  next: `${key} border-accent bg-accent text-on-accent hover:opacity-90 active:opacity-80`,
}
