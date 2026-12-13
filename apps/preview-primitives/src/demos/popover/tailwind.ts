// What both buttons share: the key's corner, its weight and its ring.
const key =
  "m-0 inline-flex cursor-pointer items-center justify-center border font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export default {
  // Outlined, on the surface: under the pointer, pressed, and while it is open.
  trigger: `${key} h-9 rounded-[0.625rem] border-line bg-surface px-3.5 text-ink hover:bg-raised active:bg-raised data-popup-open:bg-raised`,
  // A popover of words: 1rem in, so what it holds keeps its own corners.
  popup:
    "w-64 origin-(--transform-origin) rounded-[0.875rem] border border-line bg-surface p-4 text-ink shadow-float outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  title: "m-0 text-[1rem]/6 font-semibold",
  description: "mx-0 mt-1 mb-4 text-quiet",
  // The primary action, small: a popover is a dense place.
  close: `${key} h-7 rounded-lg border-accent bg-accent px-3 text-on-accent hover:opacity-90 active:opacity-80`,
}
