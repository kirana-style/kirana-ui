import { Checkbox } from "@kirana-ui/react/checkbox"

import type { Styles } from "../../styled.ts"

export default function Demo({ s }: { s: Styles<"label" | "box" | "mark"> }) {
  return (
    <label {...s.label}>
      <Checkbox.Root {...s.box} name="releases" defaultChecked>
        <Checkbox.Indicator {...s.mark}>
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
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        </Checkbox.Indicator>
      </Checkbox.Root>
      Email me about new releases
    </label>
  )
}
