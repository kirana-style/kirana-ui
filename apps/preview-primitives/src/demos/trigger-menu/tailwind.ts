export default {
  label: "flex w-72 flex-col gap-1 font-medium text-ink",
  textarea:
    "m-0 block w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 font-normal text-ink placeholder:text-quiet placeholder:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  popup:
    "max-h-[min(var(--available-height),14rem)] w-48 origin-(--transform-origin) overflow-y-auto rounded-lg border border-line bg-surface p-1 text-ink transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
  item: "cursor-default rounded-md px-2 py-1 data-highlighted:bg-raised",
  empty: "px-2 py-1 text-quiet",
}
