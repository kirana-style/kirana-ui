export default {
  row: "flex items-center gap-3",
  name: "font-medium",
  button:
    "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-line bg-surface px-3.5 font-medium whitespace-nowrap text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line",
  backdrop:
    "fixed inset-0 bg-[rgb(0_0_0/0.4)] transition-[opacity] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0",
  popup:
    "fixed top-1/2 left-1/2 w-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-[0.875rem] border border-line bg-surface p-6 text-ink shadow-float transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  title: "m-0 text-[1rem] font-semibold",
  description: "mx-0 mt-1 mb-5 text-quiet",
  form: "m-0 grid gap-6",
  input:
    "m-0 h-9 w-full rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink transition-[border-color] duration-150 ease-out hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  actions: "flex justify-end gap-2",
  save: "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-accent bg-accent px-3.5 font-medium whitespace-nowrap text-on-accent transition-[background-color,border-color,opacity] duration-150 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:opacity-80",
}
