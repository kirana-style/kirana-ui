// Quiet buttons: no border, a fill under the pointer and while open.
const key =
  "m-0 inline-flex h-9 cursor-pointer items-center gap-1 rounded-[0.625rem] border border-transparent bg-transparent ps-3.5 font-medium text-ink no-underline transition-[background-color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-raised"

export default {
  list: "m-0 flex list-none gap-1 p-0",
  // The chevron's own room stands in for some of the padding at the end.
  trigger: `${key} pe-3 data-popup-open:bg-raised`,
  // The chevron turns over while its content is shown.
  icon: "flex text-quiet transition-[rotate] duration-200 ease-out data-popup-open:rotate-180",
  link: `${key} pe-3.5`,
  popup:
    "relative h-[calc(var(--popup-height)+2px)] w-[calc(var(--popup-width)+2px)] origin-(--transform-origin) overflow-hidden rounded-[0.875rem] border border-line bg-surface text-ink shadow-float transition-[opacity,scale,width,height] duration-200 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  // The links stand 0.25rem in from the panel's edge.
  content:
    "static top-0 left-0 grid w-72 p-1 transition-[opacity] duration-200 ease-out data-ending-style:absolute data-ending-style:opacity-0 data-starting-style:opacity-0",
  // The panel's corner less the content's padding: concentric with it.
  card: "flex flex-col rounded-[0.625rem] px-2.5 py-2 text-ink no-underline transition-[background-color] duration-150 ease-out hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  cardTitle: "font-medium",
  cardText: "text-[0.8125rem]/5 text-quiet",
}
