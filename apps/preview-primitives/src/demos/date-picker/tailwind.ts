// The calendar's arrows and days are one key: square, quiet, as wide as a column.
const key =
  "m-0 inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent p-0 text-ink tabular-nums transition-[background-color,border-color,color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line data-disabled:pointer-events-none data-disabled:opacity-50"

export default {
  // The field's box, holding the date and the button. Both sit 0.25rem in, so their corner is
  // 0.625rem less 0.25rem.
  control:
    "flex h-9 w-48 items-center gap-1 rounded-[0.625rem] border border-line bg-surface ps-2.5 pe-1 text-ink transition-[border-color] duration-150 ease-out focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:border-quiet",
  // The date, bare inside the box.
  field: "flex min-w-0 flex-1 items-center tabular-nums",
  // An empty part and what stands between two parts are quiet; the part being typed in is filled.
  segment:
    "flex h-7 items-center rounded-md px-1 py-0 caret-transparent outline-none transition-[background-color,color] duration-150 ease-out focus:bg-accent focus:text-on-accent data-placeholder:not-focus:text-quiet data-[segment=literal]:p-0 data-[segment=literal]:text-quiet",
  // The calendar's button: quiet, filled while its calendar is open.
  trigger:
    "m-0 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-quiet transition-[background-color,color] duration-150 ease-out hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:bg-raised data-popup-open:text-ink",
  // The calendar's popup, under the field. Its keys sit 0.5rem in, so their corner is 0.875rem
  // less 0.5rem.
  popup:
    "origin-(--transform-origin) rounded-[0.875rem] border border-line bg-surface p-2 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  header: "flex items-center justify-between",
  heading: "font-medium tabular-nums",
  arrow: `${key} disabled:pointer-events-none disabled:opacity-50`,
  grid: "border-collapse",
  weekday: "h-6 p-0 text-center text-[0.8125rem] font-normal text-quiet",
  cell: "p-0",
  // The days either side are quiet; today is outlined, the chosen day filled.
  day: `${key} data-outside-month:not-data-selected:text-quiet data-selected:bg-accent data-selected:text-on-accent data-today:not-data-selected:border-line data-today:not-data-selected:font-medium`,
}
