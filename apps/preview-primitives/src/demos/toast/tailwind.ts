export default {
  // Outlined, on the surface: the secondary button.
  button:
    "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-line bg-surface px-3.5 font-medium whitespace-nowrap text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line",
  // A corner of the page. The toasts are stacked on its bottom edge.
  viewport: "fixed right-4 bottom-4 w-80",
  // A pane that floats over the page, stacked by its place (--toast-index, 0 for the newest).
  toast:
    "absolute right-0 bottom-0 z-[calc(10-var(--toast-index))] flex w-full origin-top [translate:var(--toast-swipe-movement-x,0px)_calc(var(--toast-index)*-0.5rem)] scale-[calc(1-var(--toast-index)*0.05)] items-center gap-3 rounded-[0.875rem] border border-line bg-surface p-4 shadow-float transition-[translate,scale,transform,opacity] duration-250 ease-out select-none after:absolute after:top-full after:left-0 after:h-2 after:w-full after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-ending-style:[transform:translateY(100%)] data-ending-style:opacity-0 data-expanded:[translate:var(--toast-swipe-movement-x,0px)_calc(var(--toast-index)*-0.5rem-var(--toast-offset-y,0px))] data-expanded:scale-100 data-limited:opacity-0 data-starting-style:[transform:translateY(100%)] data-starting-style:opacity-0 data-swiping:duration-0",
  content: "min-w-0 flex-1",
  title: "font-medium text-ink",
  description: "text-[0.8125rem]/5 text-quiet",
  // A small quiet icon button, more than the toast's corner in from its edges: its own corner.
  close:
    "m-0 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-transparent p-0 text-quiet transition-[background-color,color] duration-150 ease-out hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line",
}
