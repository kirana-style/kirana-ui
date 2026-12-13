export default {
  root: "w-64",
  // The secondary button, across the whole width, its chevron at the end.
  trigger:
    "group m-0 flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[0.625rem] border border-line bg-surface ps-3.5 pe-3 font-medium text-ink transition-[background-color,border-color,opacity] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-line disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
  // The chevron turns over while the panel is open.
  icon: "shrink-0 text-quiet transition-[rotate] duration-200 ease-out group-data-panel-open:rotate-180",
  panel:
    "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0",
  // Spaced from the trigger inside the panel, so the space folds away with it.
  list: "mt-2 rounded-[0.875rem] border border-line",
  code: "m-0 border-b border-line px-3.5 py-2 font-[ui-monospace,monospace] text-[0.8125rem]/5 last:border-b-0",
}
