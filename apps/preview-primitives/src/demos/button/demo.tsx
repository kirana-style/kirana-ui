import { Button } from "@kirana-ui/react/button"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"row" | "button" | "secondary">
}) {
  const [count, setCount] = useState(0)
  return (
    <div {...s.row}>
      <Button onClick={() => setCount(count + 1)} {...s.button}>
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
        Add to basket ({count})
      </Button>
      {/* Disabled, yet still reached with Tab, so it can be read. */}
      <Button disabled focusableWhenDisabled {...s.secondary}>
        Sold out
      </Button>
    </div>
  )
}
