export default {
  root: "flex w-64 flex-col gap-2",
  label: "font-medium text-ink",
  control:
    "m-0 h-9 w-full rounded-[0.625rem] border border-line bg-surface px-3.5 text-ink transition-[border-color] duration-150 ease-out placeholder:text-quiet placeholder:opacity-100 hover:border-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring read-only:bg-raised disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:border-danger",
  description: "m-0 text-[0.8125rem]/5 text-quiet",
  error:
    "text-[0.8125rem]/5 text-danger opacity-100 transition-[opacity] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0",
}
