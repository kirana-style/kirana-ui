import { Collapsible } from "@kirana-ui/react/collapsible"

import type { Styles } from "../../styled.ts"

const KEYS = ["alien-bean-pasta", "quiet-otter-lamp", "horse-battery-staple"]

export default function Demo({
  s,
}: {
  s: Styles<"root" | "trigger" | "icon" | "panel" | "list" | "code">
}) {
  return (
    <Collapsible.Root {...s.root}>
      <Collapsible.Trigger {...s.trigger}>
        Recovery keys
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
          <path d="M4 6l4 4 4-4" />
        </svg>
      </Collapsible.Trigger>
      <Collapsible.Panel {...s.panel}>
        <div {...s.list}>
          {KEYS.map((key) => (
            <p key={key} {...s.code}>
              {key}
            </p>
          ))}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
