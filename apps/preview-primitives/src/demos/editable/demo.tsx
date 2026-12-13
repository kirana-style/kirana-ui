import { Editable } from "@kirana-ui/react/editable"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"root" | "preview" | "input" | "edit" | "icon" | "save" | "cancel">
}) {
  return (
    <Editable.Root
      defaultValue="Moonlight garden"
      placeholder="Name your project"
      activation="click"
      {...s.root}
    >
      <Editable.Preview {...s.preview} />
      <Editable.Input aria-label="Project name" {...s.input} />
      <Editable.EditTrigger aria-label="Rename project" {...s.edit}>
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
          {...s.icon}
        >
          <path d="M3 13h2.5l7.25-7.25-2.5-2.5L3 10.5V13z" />
        </svg>
      </Editable.EditTrigger>
      <Editable.SubmitTrigger {...s.save}>Save</Editable.SubmitTrigger>
      <Editable.CancelTrigger {...s.cancel}>Cancel</Editable.CancelTrigger>
    </Editable.Root>
  )
}
