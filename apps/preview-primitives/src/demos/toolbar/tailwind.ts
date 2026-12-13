export default {
  // A key that holds the others 0.25rem in, so theirs is 0.625rem less 0.25rem.
  root: "flex items-center gap-1 rounded-[0.625rem] border border-line bg-surface p-1",
  group: "flex gap-1",
  // A toggle, a button and a link of the toolbar: the small quiet button, at 0.375rem. A toggle
  // while it is pressed is raised, with a hairline.
  item: "m-0 inline-flex h-7 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent px-3 font-medium whitespace-nowrap text-ink no-underline transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line data-pressed:border-line data-pressed:bg-raised",
  separator: "m-1 w-px self-stretch bg-line",
  // The field, as small as the buttons beside it and with their corner.
  input:
    "m-0 h-7 w-12 rounded-md border border-line bg-surface px-2 text-center text-ink tabular-nums transition-[border-color] duration-150 ease-out hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
}
