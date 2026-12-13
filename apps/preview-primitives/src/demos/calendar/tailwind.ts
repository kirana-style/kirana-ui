// The arrows and the days are one key: square, quiet, as wide as a column.
const key =
  "m-0 inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent p-0 text-ink tabular-nums transition-[background-color,border-color,color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line data-disabled:pointer-events-none data-disabled:opacity-50"

export default {
  stack: "grid justify-items-center gap-2",
  // A panel: its keys sit 0.5rem in, so their corner is 0.875rem less 0.5rem.
  root: "rounded-[0.875rem] border border-line bg-surface p-2 text-ink",
  header: "flex items-center justify-between",
  heading: "font-medium tabular-nums",
  arrow: `${key} disabled:pointer-events-none disabled:opacity-50`,
  grid: "border-collapse",
  weekday: "h-6 p-0 text-center text-[0.8125rem] font-normal text-quiet",
  cell: "p-0",
  // The days either side are quiet; today is outlined, the chosen day filled.
  day: `${key} data-outside-month:not-data-selected:text-quiet data-selected:bg-accent data-selected:text-on-accent data-today:not-data-selected:border-line data-today:not-data-selected:font-medium`,
  chosen: "m-0 text-[0.8125rem]/5 text-quiet",
}
