// The thumbs: a rim of the surface and a quiet hairline keep them seen on any colour; they float.
const thumb =
  "size-4 rounded-full border-2 border-surface bg-(--color) [box-shadow:0_0_0_1px_var(--quiet),var(--shadow)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default {
  root: "inline-flex",
  // A key showing the colour: its swatch 0.25rem in, at 0.625rem less 0.25rem. Pressed, and while
  // its picker is open, it is filled.
  trigger:
    "m-0 flex h-9 cursor-pointer items-center gap-2 rounded-[0.625rem] border border-line bg-surface ps-1 pe-3.5 font-medium text-ink transition-[background-color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-raised data-popup-open:bg-raised",
  swatch: "block size-7 rounded-md border border-line bg-(--color)",
  value: "tabular-nums",
  // A popover: 1rem of padding, so what is inside keeps its own corners.
  popup:
    "flex w-64 origin-(--transform-origin) flex-col gap-3 rounded-[0.875rem] border border-line bg-surface p-4 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  area: "relative h-32 cursor-crosshair rounded-[0.625rem] [background-image:linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,var(--hue-color))]",
  areaThumb: thumb,
  slider: "flex h-4 cursor-pointer items-center",
  track:
    "relative h-3 w-full rounded-full [background-image:linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]",
  sliderThumb: thumb,
  label: "flex items-center gap-3",
  labelText: "font-medium text-ink",
  input:
    "m-0 h-9 w-full min-w-0 rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink tabular-nums transition-[border-color] duration-150 ease-out hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
}
