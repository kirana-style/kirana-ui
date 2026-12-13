export default {
  // Outlined, on the surface: the secondary button.
  button:
    "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-line bg-surface px-3.5 font-medium whitespace-nowrap text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line",
  // It fades as the drawer is dragged away.
  backdrop:
    "fixed inset-0 bg-[rgb(0_0_0/0.4)] opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-[opacity] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0",
  // A pane held 0.5rem off the bottom edge, which it slides in from, following the finger.
  popup:
    "fixed right-2 bottom-2 left-2 mx-auto my-0 max-w-[28rem] translate-y-[var(--drawer-swipe-movement-y,0px)] touch-none rounded-[0.875rem] border border-line bg-surface px-6 pt-3 pb-6 text-ink shadow-float transition-[translate] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:translate-y-[calc(100%+0.5rem)] data-starting-style:translate-y-[calc(100%+0.5rem)] data-swiping:duration-0",
  // Under it, the title starts 1.5rem from the top, as far as the sides are.
  handle: "mx-auto mt-0 mb-2 h-1 w-10 rounded-full bg-line",
  title: "m-0 text-[1rem]/6 font-semibold",
  description: "mx-0 mt-1 mb-0 text-quiet",
  actions: "mt-6 flex justify-end",
}
