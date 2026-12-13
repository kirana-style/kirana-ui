export default {
  frame: "grid w-56 gap-4",
  // A label over its control.
  field: "grid gap-2",
  label: "font-medium text-ink",
  input:
    "m-0 h-9 w-full rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink transition-[border-color] duration-150 ease-out hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  // A panel round the code. Its padding is the quiet zone a reader needs, and at 1rem the square
  // code inside is clear of its corner. Too long for a code, the panel says so. Dark on light
  // by night too: a reader's camera may not read a light code on dark.
  root: "[color-scheme:light] rounded-[0.875rem] border border-line bg-surface p-4 data-invalid:border-danger",
  code: "block h-auto w-full [shape-rendering:crispEdges]",
  pattern: "fill-ink",
}
