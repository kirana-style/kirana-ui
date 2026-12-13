import { Autocomplete } from "@kirana-ui/react/autocomplete"

import type { Styles } from "../../styled.ts"

const COLOURS = [
  "Amber",
  "Coral",
  "Crimson",
  "Emerald",
  "Indigo",
  "Ivory",
  "Lavender",
  "Olive",
  "Teal",
  "Violet",
]

export default function Demo({
  s,
}: {
  s: Styles<"label" | "input" | "popup" | "item" | "empty">
}) {
  return (
    <Autocomplete.Root name="colour" openOnInputClick>
      <label {...s.label}>
        Colour
        <Autocomplete.Input placeholder="Type a colour" {...s.input} />
      </label>
      <Autocomplete.Portal>
        <Autocomplete.Positioner sideOffset={6}>
          <Autocomplete.Popup aria-label="Colours" {...s.popup}>
            {COLOURS.map((each) => (
              <Autocomplete.Item key={each} value={each} {...s.item}>
                {each}
              </Autocomplete.Item>
            ))}
            <Autocomplete.Empty {...s.empty}>
              No colour by that name
            </Autocomplete.Empty>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  )
}
