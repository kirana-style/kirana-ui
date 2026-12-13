import { Pagination } from "@kirana-ui/react/pagination"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"root" | "step" | "item" | "ellipsis">
}) {
  return (
    <Pagination.Root count={120} pageSize={10} defaultPage={3} {...s.root}>
      <Pagination.Previous aria-label="Previous page" {...s.step}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 4L6 8l4 4" />
        </svg>
      </Pagination.Previous>
      <Pagination.Items>
        {(entry) =>
          entry.type === "page" ? (
            <Pagination.Item page={entry.page} {...s.item}>
              {entry.page}
            </Pagination.Item>
          ) : (
            <Pagination.Ellipsis {...s.ellipsis}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="4" cy="8" r="0.75" />
                <circle cx="8" cy="8" r="0.75" />
                <circle cx="12" cy="8" r="0.75" />
              </svg>
            </Pagination.Ellipsis>
          )
        }
      </Pagination.Items>
      <Pagination.Next aria-label="Next page" {...s.step}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 4l4 4-4 4" />
        </svg>
      </Pagination.Next>
    </Pagination.Root>
  )
}
