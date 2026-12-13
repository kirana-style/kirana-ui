const key =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-[0.625rem] border px-3.5 font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50"

export default {
  row: "flex gap-2",
  // The primary action: ink on white. The count keeps its width as it changes.
  button: `${key} border-accent bg-accent text-on-accent tabular-nums hover:opacity-90 active:opacity-80`,
  // Outlined, on the surface.
  secondary: `${key} border-line bg-surface text-ink hover:bg-raised active:bg-line`,
}
