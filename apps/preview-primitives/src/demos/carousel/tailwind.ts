const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default {
  root: "w-72",
  // What scrolls, a slide at a time. It holds the slides, so it has the corner of what holds
  // others, and clips them to it. The arrows and the dots move it: no scrollbar.
  viewport: `flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-[0.875rem] [scrollbar-width:none] ${ring}`,
  item: "flex h-32 w-full flex-none snap-start flex-col items-center justify-center gap-1 bg-raised",
  title: "m-0 font-medium text-ink",
  text: "m-0 text-quiet",
  controls: "mt-3 flex items-center justify-between",
  // The secondary button, square, its chevron alone; disabled at either end.
  arrow: `m-0 inline-flex size-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-line bg-surface p-0 text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised active:bg-line data-disabled:pointer-events-none data-disabled:opacity-50 ${ring}`,
  dots: "flex gap-2",
  dot: `m-0 size-2 cursor-pointer rounded-full border-0 bg-line p-0 transition-[background-color] duration-150 ease-out hover:bg-quiet data-current:bg-accent ${ring}`,
}
