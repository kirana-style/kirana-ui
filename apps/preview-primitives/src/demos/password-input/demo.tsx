import { PasswordInput } from "@kirana-ui/react/password-input"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"field" | "label" | "root" | "input" | "toggle" | "icon">
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div {...s.field}>
      <span aria-hidden="true" {...s.label}>
        Password
      </span>
      <PasswordInput.Root
        visible={visible}
        onVisibleChange={(next: boolean) => setVisible(next)}
        {...s.root}
      >
        <PasswordInput.Input
          aria-label="Password"
          autoComplete="new-password"
          {...s.input}
        />
        <PasswordInput.Toggle {...s.toggle}>
          <PasswordInput.Indicator>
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
              <path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z" />
              <circle cx="8" cy="8" r="2" />
              {/* Struck through while the password can be read: pressed, it hides it. */}
              {visible ? <path d="M3 3l10 10" /> : null}
            </svg>
          </PasswordInput.Indicator>
        </PasswordInput.Toggle>
      </PasswordInput.Root>
    </div>
  )
}
