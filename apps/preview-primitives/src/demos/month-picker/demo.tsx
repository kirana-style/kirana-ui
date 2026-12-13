import { MonthPicker } from "@kirana-ui/react/month-picker"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

// A month comes as its first day ("2026-03-01"), a date with no time: named in UTC, it stays
// that day wherever the reader is.
const monthName = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

export default function Demo({
  s,
}: {
  s: Styles<
    | "stack"
    | "root"
    | "header"
    | "heading"
    | "arrow"
    | "grid"
    | "cell"
    | "month"
    | "chosen"
  >
}) {
  const [month, setMonth] = useState<string | null>(null)
  return (
    <div {...s.stack}>
      <MonthPicker.Root locale="en-US" onValueChange={setMonth} {...s.root}>
        <div {...s.header}>
          <MonthPicker.Previous aria-label="Previous year" {...s.arrow}>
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
          </MonthPicker.Previous>
          <MonthPicker.Heading {...s.heading} />
          <MonthPicker.Next aria-label="Next year" {...s.arrow}>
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
          </MonthPicker.Next>
        </div>
        <MonthPicker.Grid {...s.grid}>
          <tbody>
            <MonthPicker.Rows>
              {(row) => (
                <tr>
                  {row.map((each) => (
                    <MonthPicker.Cell
                      key={each.month}
                      month={each.month}
                      {...s.cell}
                    >
                      <MonthPicker.Month {...s.month}>
                        {each.short}
                      </MonthPicker.Month>
                    </MonthPicker.Cell>
                  ))}
                </tr>
              )}
            </MonthPicker.Rows>
          </tbody>
        </MonthPicker.Grid>
      </MonthPicker.Root>
      <p {...s.chosen}>
        {month
          ? `Starts in ${monthName.format(new Date(month))}`
          : "Pick a start month"}
      </p>
    </div>
  )
}
