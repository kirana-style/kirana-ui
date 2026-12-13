export default {
  // A label over its control.
  root: "flex flex-col items-start gap-2",
  label: "font-medium text-ink",
  // The field's box. Its segments sit 0.25rem in, so their corner is 0.625rem less 0.25rem.
  field:
    "flex h-9 w-48 items-center rounded-[0.625rem] border border-line bg-surface px-2.5 text-ink tabular-nums transition-[border-color] duration-150 ease-out focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:border-quiet data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:border-danger",
  // An empty part and what stands between two parts are quiet; the part being typed in is filled.
  segment:
    "flex h-7 items-center rounded-md px-1 py-0 caret-transparent outline-none transition-[background-color,color] duration-150 ease-out focus:bg-accent focus:text-on-accent data-placeholder:not-focus:text-quiet data-[segment=literal]:p-0 data-[segment=literal]:text-quiet",
}
