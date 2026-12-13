export default {
  form: "flex w-64 flex-col gap-4",
  field: "flex flex-col gap-2",
  label: "font-medium text-ink",
  control:
    "m-0 h-9 w-full rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink transition-[border-color] duration-150 ease-out placeholder:text-quiet placeholder:opacity-100 hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-invalid:border-danger",
  error:
    "text-[0.8125rem]/5 text-danger opacity-100 transition-[opacity] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0",
  submit:
    "m-0 inline-flex items-center justify-center gap-2 h-9 cursor-pointer rounded-[0.625rem] border px-3.5 font-medium whitespace-nowrap transition-[background-color,border-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border-accent bg-accent text-on-accent hover:opacity-90 active:opacity-80",
  status: "m-0 min-h-5 text-[0.8125rem]/5 text-quiet",
}
