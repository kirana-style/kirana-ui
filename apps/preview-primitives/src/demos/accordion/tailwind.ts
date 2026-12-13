export default {
  root: "w-80",
  item: "border-b border-line last:border-b-0",
  header: "m-0 font-medium",
  trigger:
    "group flex w-full cursor-pointer items-center justify-between gap-4 rounded-md border-none bg-transparent px-0 py-3 text-start text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  icon: "shrink-0 text-quiet transition-[rotate] duration-200 ease-out group-data-panel-open:rotate-180",
  panel:
    "h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0",
  text: "m-0 pb-3 text-quiet",
}
