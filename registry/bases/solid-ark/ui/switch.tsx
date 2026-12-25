import { createMemo, mergeProps, splitProps } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  SwitchControl,
  SwitchHiddenInput,
  SwitchRoot,
  SwitchThumb,
} from "@ark-ui/solid"
import { switchStyles } from "../../../styles/switch.styles"
import type { Sx } from "@kirana-style/core"
import type { SwitchRootProps } from "@ark-ui/solid"

function Switch(props: {
  id?: string | undefined
  /** Base UI's boolean: Ark's own takes `"indeterminate"` too, so a bare attribute would not read as `true`. */
  defaultChecked?: boolean | undefined
  size?: "sm" | "default" | undefined
  asChild?: SwitchRootProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps({ size: "default" } as const, props),
    ["id", "defaultChecked", "size", "asChild", "class", "sx"]
  )
  // `id` names the hidden input, so a `<Label for>` beside the switch reaches it.

  // `aria-invalid`, as upstream's demos mark an invalid control: Ark's `invalid`, which marks the box.
  const invalid = createMemo(() =>
    [true, "true", ""].includes(rest["aria-invalid"] as never)
  )
  return (
    <SwitchRoot
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      defaultChecked={local.defaultChecked}
      invalid={invalid() || undefined}
      {...rest}
      ids={local.id ? { hiddenInput: local.id } : undefined}
      {...styleProps(switchStyles.wrapper)}
    >
      <SwitchControl
        data-slot="switch"
        data-size={local.size}
        {...styleProps(local.class, switchStyles.root, local.sx)}
      >
        <SwitchThumb
          data-slot="switch-thumb"
          {...styleProps(switchStyles.thumb)}
        />
      </SwitchControl>
      {/* The element a reader's focus lands on: Ark UI hides its control and leaves the input a
          checkbox, so the switch role is written here. */}
      <SwitchHiddenInput role="switch" />
    </SwitchRoot>
  )
}

export { Switch }
