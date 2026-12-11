const button =
  "cursor-pointer rounded-md border-none bg-transparent p-0 text-ink hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default {
  root: "w-fit rounded-xl border border-line bg-surface p-3 text-ink",
  header: "mb-2 flex items-center justify-between",
  heading: "font-medium",
  arrow: `${button} flex size-8 items-center justify-center`,
  grid: "border-collapse",
  cell: "p-0",
  year: `${button} h-10 w-16 data-selected:bg-accent data-selected:text-on-accent data-today:font-bold`,
  chosen: "m-0 mt-2 text-center text-quiet",
}
