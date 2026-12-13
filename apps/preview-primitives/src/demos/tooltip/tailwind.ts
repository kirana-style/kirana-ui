export default {
  // Outlined, on the surface: the secondary button.
  trigger:
    "m-0 inline-flex h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-line bg-surface px-3.5 font-medium whitespace-nowrap text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line",
  // The small form of a popup: ink, no hairline. It grows from its trigger.
  popup:
    "origin-(--transform-origin) rounded-lg bg-accent px-2 py-1 text-[0.8125rem]/5 text-on-accent shadow-float transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  // A square turned on its corner, half of it past the edge the trigger is beyond.
  arrow:
    "size-2.5 rotate-45 bg-accent data-[side=bottom]:-top-1.25 data-[side=top]:-bottom-1.25",
}
