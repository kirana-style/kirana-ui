import { YearPicker } from "@kirana-ui/react/year-picker"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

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
    | "year"
    | "chosen"
  >
}) {
  // A year is its first day: "1998-01-01".
  const [built, setBuilt] = useState<string | null>(null)
  return (
    <div {...s.stack}>
      <YearPicker.Root locale="en-US" onValueChange={setBuilt} {...s.root}>
        <div {...s.header}>
          <YearPicker.Previous aria-label="Previous years" {...s.arrow}>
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
          </YearPicker.Previous>
          <YearPicker.Heading {...s.heading} />
          <YearPicker.Next aria-label="Next years" {...s.arrow}>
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
          </YearPicker.Next>
        </div>
        <YearPicker.Grid {...s.grid}>
          <tbody>
            <YearPicker.Rows>
              {(row) => (
                <tr>
                  {row.map((each) => (
                    <YearPicker.Cell
                      key={each.year}
                      year={each.year}
                      {...s.cell}
                    >
                      <YearPicker.Year {...s.year}>
                        {each.label}
                      </YearPicker.Year>
                    </YearPicker.Cell>
                  ))}
                </tr>
              )}
            </YearPicker.Rows>
          </tbody>
        </YearPicker.Grid>
      </YearPicker.Root>
      <p {...s.chosen}>
        {built ? `Built in ${built.slice(0, 4)}` : "When was the house built?"}
      </p>
    </div>
  )
}
