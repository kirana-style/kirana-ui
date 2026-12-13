import { Listbox } from "@kirana-ui/react/listbox"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

const FRUITS = ["Apple", "Banana", "Blueberry", "Cherry", "Mango"]

export default function Demo({
  s,
}: {
  s: Styles<"root" | "item" | "indicator">
}) {
  const [chosen, setChosen] = useState(["Banana"])
  return (
    <Listbox.Root
      aria-label="Fruit"
      value={chosen}
      onValueChange={(next) => setChosen(next)}
      {...s.root}
    >
      {FRUITS.map((fruit) => (
        <Listbox.Item
          key={fruit}
          value={fruit}
          disabled={fruit === "Blueberry"}
          {...s.item}
        >
          {fruit}
          <Listbox.ItemIndicator {...s.indicator}>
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
          </Listbox.ItemIndicator>
        </Listbox.Item>
      ))}
    </Listbox.Root>
  )
}
