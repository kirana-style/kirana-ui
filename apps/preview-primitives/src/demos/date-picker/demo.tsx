import { DatePicker } from "@kirana-ui/react/date-picker"
import { useRef } from "react"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<
    | "control"
    | "field"
    | "segment"
    | "trigger"
    | "popup"
    | "header"
    | "heading"
    | "arrow"
    | "grid"
    | "weekday"
    | "cell"
    | "day"
  >
}) {
  // The calendar opens under the whole field, not only under its button.
  const control = useRef<HTMLDivElement>(null)
  return (
    <DatePicker.Root
      locale="en-US"
      name="due"
      defaultValue="2026-03-14"
      fixedWeeks
    >
      <div ref={control} {...s.control}>
        <DatePicker.Field {...s.field} aria-label="Due date">
          <DatePicker.Segments>
            {(segment) => (
              <DatePicker.Segment {...s.segment} segment={segment} />
            )}
          </DatePicker.Segments>
          <DatePicker.Input />
        </DatePicker.Field>
        <DatePicker.Trigger {...s.trigger} aria-label="Pick a day">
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
            <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
            <path d="M2.5 7h11M5.5 2v3M10.5 2v3" />
          </svg>
        </DatePicker.Trigger>
      </div>
      <DatePicker.Portal>
        <DatePicker.Positioner anchor={control} align="start" sideOffset={6}>
          <DatePicker.Popup {...s.popup} aria-label="Calendar">
            <DatePicker.Calendar>
              <div {...s.header}>
                <DatePicker.Previous {...s.arrow} aria-label="Previous month">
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
                </DatePicker.Previous>
                <DatePicker.Heading {...s.heading} />
                <DatePicker.Next {...s.arrow} aria-label="Next month">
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
                </DatePicker.Next>
              </div>
              <DatePicker.Grid {...s.grid}>
                <thead>
                  <tr>
                    <DatePicker.Weekdays>
                      {(weekday) => (
                        <DatePicker.HeadCell {...s.weekday} weekday={weekday}>
                          {weekday.narrow}
                        </DatePicker.HeadCell>
                      )}
                    </DatePicker.Weekdays>
                  </tr>
                </thead>
                <tbody>
                  <DatePicker.Weeks>
                    {(week) => (
                      <tr>
                        {week.map((day) => (
                          <DatePicker.Cell
                            {...s.cell}
                            key={day.date}
                            date={day.date}
                          >
                            <DatePicker.Day {...s.day} date={day.date}>
                              {day.label}
                            </DatePicker.Day>
                          </DatePicker.Cell>
                        ))}
                      </tr>
                    )}
                  </DatePicker.Weeks>
                </tbody>
              </DatePicker.Grid>
            </DatePicker.Calendar>
          </DatePicker.Popup>
        </DatePicker.Positioner>
      </DatePicker.Portal>
    </DatePicker.Root>
  )
}
