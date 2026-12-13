// What every button here shares: the key's corner, its weight and its ring.
const key =
  "m-0 inline-flex cursor-pointer items-center justify-center border font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
// In the popup, a dense place: the small buttons.
const small = `${key} h-7 rounded-lg px-3`

export default {
  root: "flex flex-col items-center gap-4",
  // The primary action: ink on white.
  start: `${key} h-9 rounded-[0.625rem] border-accent bg-accent px-3.5 text-on-accent hover:opacity-90 active:opacity-80`,
  targets: "flex gap-2",
  // What the tour points at, one after the other: pills.
  target:
    "rounded-full border border-line bg-surface px-3 py-1 font-medium text-ink",
  // A layer over the page, its hole over the step's target; round a pill, it is a pill.
  spotlight:
    "fixed inset-0 transition-[opacity] duration-150 ease-out before:absolute before:top-(--spotlight-top) before:left-(--spotlight-left) before:h-(--spotlight-height) before:w-(--spotlight-width) before:rounded-full before:transition-[top,left,width,height] before:duration-200 before:ease-out before:content-[''] before:[box-shadow:0_0_0_9999px_rgb(0_0_0/0.4)] data-ending-style:opacity-0 data-starting-style:opacity-0",
  // A popover of words: 1rem in, so what it holds keeps its own corners.
  popup:
    "w-64 origin-(--transform-origin) rounded-[0.875rem] border border-line bg-surface p-4 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  // A square turned on its corner, in the popup's fill, its hairline on the sides away from it.
  arrow:
    "size-2.5 rotate-45 border border-line bg-surface data-[side=bottom]:-top-1.25 data-[side=bottom]:border-r-0 data-[side=bottom]:border-b-0 data-[side=top]:-bottom-1.25 data-[side=top]:border-t-0 data-[side=top]:border-l-0",
  title: "m-0 text-[1rem]/6 font-semibold",
  description: "mx-0 mt-1 mb-4 text-quiet",
  footer: "flex items-center gap-2",
  // The step's number keeps its width as it changes.
  count: "me-auto text-[0.8125rem]/5 text-quiet tabular-nums",
  // Outlined, on the surface. On the first step there is nowhere to go back to.
  back: `${small} border-line bg-surface text-ink hover:bg-raised active:bg-line data-disabled:pointer-events-none data-disabled:opacity-50`,
  next: `${small} border-accent bg-accent text-on-accent hover:opacity-90 active:opacity-80`,
}
