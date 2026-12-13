// The small quiet button, square: a page, or a step with its chevron alone.
const key =
  "m-0 inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-transparent px-1 font-medium text-ink tabular-nums transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line"

export default {
  root: "flex items-center gap-1",
  // On the first page there is none before, on the last none after.
  step: `${key} data-disabled:pointer-events-none data-disabled:opacity-50`,
  // The page shown: pressed, raised with a hairline.
  item: `${key} data-selected:border-line data-selected:bg-raised`,
  ellipsis: "inline-flex size-7 items-center justify-center text-quiet",
}
