export default {
  // A label over its control, a hint under it.
  field: "grid w-72 gap-2",
  label: "font-medium text-ink",
  // The tags and the input, one field. Its tags sit 0.25rem in, at 0.625rem less 0.25rem.
  root: "flex min-h-9 cursor-text flex-wrap items-center gap-1 rounded-[0.625rem] border border-line bg-surface p-1 transition-[border-color] duration-150 ease-out focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:border-quiet",
  list: "flex flex-wrap gap-1",
  // A chip, outlined while reached with the arrows or edited in place.
  tag: "flex h-7 cursor-default items-center rounded-md bg-raised ps-2 font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-editing:outline-2 data-editing:outline-offset-2 data-editing:outline-ring",
  tagInput: "m-0 w-24 border-0 bg-transparent p-0 text-inherit outline-none",
  // Flush with the chip's end, so it takes the chip's corner.
  remove:
    "m-0 inline-flex h-full w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet transition-[background-color,color] duration-150 ease-out hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  icon: "block",
  // Bare inside the field: its text starts 0.875rem in, as a field's does.
  input:
    "m-0 h-7 min-w-0 flex-[1_1_6rem] border-0 bg-transparent px-2.5 py-0 text-ink outline-none placeholder:text-quiet placeholder:opacity-100",
  hint: "m-0 text-[0.8125rem]/5 text-quiet",
}
