export default {
  text: "m-0 text-quiet",
  // A link: its corner is the focus ring's.
  trigger:
    "rounded-md font-medium text-ink underline decoration-line underline-offset-[0.25rem] transition-[text-decoration-color] duration-150 ease-out hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  // A card of words: 1rem in. It floats over the page, and grows from its trigger.
  popup:
    "flex w-64 origin-(--transform-origin) flex-col rounded-[0.875rem] border border-line bg-surface p-4 text-ink shadow-float transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  name: "text-[1rem]/6 font-semibold",
  handle: "text-[0.8125rem]/5 text-quiet",
  bio: "mt-3",
}
