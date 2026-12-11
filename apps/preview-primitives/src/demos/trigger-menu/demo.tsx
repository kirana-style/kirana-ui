import { TriggerMenu } from "@kirana-ui/react/trigger-menu"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

const TEAMMATES = [
  "Hollis Grant",
  "Inès Moreau",
  "Kofi Mensah",
  "Tomasz Wójcik",
]

export default function Demo({
  s,
}: {
  s: Styles<"label" | "textarea" | "popup" | "item" | "empty">
}) {
  const [comment, setComment] = useState("")

  return (
    <TriggerMenu.Root>
      <label {...s.label}>
        Comment
        <TriggerMenu.Textarea
          {...s.textarea}
          rows={3}
          placeholder="Type @ to mention a teammate"
          value={comment}
          onChange={(event) => setComment(event.currentTarget.value)}
        />
      </label>
      <TriggerMenu.Portal>
        <TriggerMenu.Positioner sideOffset={4}>
          <TriggerMenu.Popup {...s.popup} aria-label="Teammates">
            {TEAMMATES.map((name) => (
              <TriggerMenu.Item key={name} {...s.item}>
                {name}
              </TriggerMenu.Item>
            ))}
            <TriggerMenu.Empty {...s.empty}>
              No teammate found
            </TriggerMenu.Empty>
          </TriggerMenu.Popup>
        </TriggerMenu.Positioner>
      </TriggerMenu.Portal>
    </TriggerMenu.Root>
  )
}
