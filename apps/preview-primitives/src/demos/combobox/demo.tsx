import { Combobox } from "@kirana-ui/react/combobox"
import { useRef } from "react"

import type { Styles } from "../../styled.ts"

const FRUITS = [
  "Apple",
  "Apricot",
  "Banana",
  "Cherry",
  "Mango",
  "Orange",
  "Peach",
  "Pear",
]

export default function Demo({
  s,
}: {
  s: Styles<
    "control" | "input" | "trigger" | "popup" | "item" | "check" | "empty"
  >
}) {
  // The box round the input and its button: the list is placed against it, as wide as it.
  const control = useRef<HTMLDivElement>(null)
  return (
    <Combobox.Root name="fruit">
      <div ref={control} {...s.control}>
        <Combobox.Input
          {...s.input}
          aria-label="Fruit"
          placeholder="Pick a fruit"
        />
        <Combobox.Trigger {...s.trigger} aria-label="Show fruits">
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
            <path d="M4 6l4 4 4-4" />
          </svg>
        </Combobox.Trigger>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={6} anchor={control}>
          <Combobox.Popup {...s.popup} aria-label="Fruits">
            {FRUITS.map((fruit) => (
              <Combobox.Item key={fruit} value={fruit} {...s.item}>
                <span>{fruit}</span>
                <Combobox.ItemIndicator {...s.check}>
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
                </Combobox.ItemIndicator>
              </Combobox.Item>
            ))}
            <Combobox.Empty {...s.empty}>No fruit found</Combobox.Empty>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
