import { NumberField } from "@kirana-ui/react/number-field"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"root" | "label" | "group" | "step" | "input">
}) {
  return (
    <NumberField.Root defaultValue={2} min={1} max={8} {...s.root}>
      <span aria-hidden="true" {...s.label}>
        Tickets
      </span>
      <NumberField.Group {...s.group}>
        <NumberField.Decrement aria-label="One ticket fewer" {...s.step}>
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
            <path d="M3.5 8h9" />
          </svg>
        </NumberField.Decrement>
        <NumberField.Input aria-label="Tickets" {...s.input} />
        <NumberField.Increment aria-label="One ticket more" {...s.step}>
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
            <path d="M8 3.5v9M3.5 8h9" />
          </svg>
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  )
}
