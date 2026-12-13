export default {
  frame: "flex w-72 flex-col gap-2",
  root: "relative",
  viewport:
    "h-56 overflow-y-auto rounded-[0.875rem] border border-line bg-surface [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  content: "flex flex-col gap-2 p-4",
  theirs:
    "m-0 max-w-[80%] self-start rounded-[0.875rem] rounded-es-sm bg-raised px-3 py-2 text-ink",
  mine: "m-0 max-w-[80%] self-end rounded-[0.875rem] rounded-ee-sm bg-accent px-3 py-2 text-on-accent",
  button:
    "absolute bottom-3 left-1/2 inline-flex h-9 -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-3.5 font-medium text-ink opacity-100 shadow-float transition-[opacity,background-color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line data-at-bottom:opacity-0",
  form: "flex gap-2",
  input:
    "m-0 h-9 min-w-0 flex-1 rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink transition-[border-color] duration-150 ease-out placeholder:text-quiet placeholder:opacity-100 hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  // The primary action: ink on white.
  send: "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-accent bg-accent px-3.5 font-medium whitespace-nowrap text-on-accent transition-[opacity] duration-150 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:opacity-80",
}
