// What every button here shares: the key's size, its corner and its ring.
const key =
  "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border px-3.5 font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default {
  // Outlined, on the surface; the trigger says in red what it leads to.
  trigger: `${key} border-line bg-surface text-danger hover:bg-raised active:bg-line`,
  backdrop:
    "fixed inset-0 bg-[rgb(0_0_0/0.4)] transition-[opacity] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0",
  // It floats over the page: the shadow of what floats.
  popup:
    "fixed top-1/2 left-1/2 w-88 max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-[0.875rem] border border-line bg-surface p-6 text-ink shadow-float transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  title: "m-0 text-[1rem]/6 font-semibold",
  description: "mx-0 mt-1 mb-0 text-quiet",
  actions: "mt-6 flex justify-end gap-2",
  cancel: `${key} border-line bg-surface text-ink hover:bg-raised active:bg-line`,
  // The primary action, in the colour of danger.
  confirm: `${key} border-danger bg-danger text-on-accent hover:opacity-90 active:opacity-80`,
}
