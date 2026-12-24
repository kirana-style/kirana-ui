import * as React from "react"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { props as styleProps } from "@kirana-style/core"

import type { Sx } from "../../../lib/sx"
import { slotOf, slotRender } from "../../../lib/uisdk-slot"
import { input } from "../../../styles/input.styles"

type InputProps = React.ComponentProps<typeof InputPrimitive>

/** Base UI's Input's props, whose value may be a number, as an `<input>`'s; ui-sdk's is a string. */
function Input({
  sx,
  type,
  value,
  defaultValue,
  ...props
}: Omit<InputProps, "className" | "value" | "defaultValue"> & {
  sx?: Sx | undefined
  value?: string | number | undefined
  defaultValue?: string | number | undefined
}) {
  return (
    <InputPrimitive
      type={type}
      {...(value === undefined ? {} : { value: String(value) })}
      {...(defaultValue === undefined
        ? {}
        : { defaultValue: String(defaultValue) })}
      {...props}
      render={slotRender(slotOf(props, "input"), "input", props.render)}
      {...styleProps(input, sx)}
    />
  )
}

export { Input }
