export default {
  // A scroller's box. The library places the scrollbar against it.
  root: "h-40 w-64 rounded-[0.875rem] border border-line bg-surface",
  // The element that scrolls: the keyboard reaches it when there is more to see.
  viewport:
    "h-full overscroll-contain rounded-[0.875rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  content: "px-4 py-3",
  title: "m-0 pb-1 font-medium text-ink",
  // A hairline between the notes, none under the last.
  text: "m-0 border-b border-line py-2 text-quiet last:border-b-0",
  // Its thickness is the design's, its place the library's. Its ends are held 0.375rem in, so the
  // thumb stays inside the box's rounded corners.
  scrollbar: "flex w-2 px-0.5 py-1.5",
  // Its length and its place are the component's to write.
  thumb: "grow rounded-full bg-line",
}
