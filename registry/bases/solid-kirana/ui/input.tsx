import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { Input as InputPrimitive } from "@kirana-ui/solid/input"
import { input } from "../../../styles/input.styles"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

function Input(
  props: Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class" | "value"> & {
    value?: string | number
    class?: string
    sx?: Sx
  }
) {
  const local = props
  const rest = omit(props, "value", "disabled", "class", "sx")
  /** `value`, as on a native one, its changes the caller's `onInput`. */
  // PF-110: the primitive's `disabled` is a boolean where Solid's own `<input>` also takes `""`,
  // the attribute present: it is read as on the element.
  return (
    <InputPrimitive
      data-slot="input"
      value={local.value}
      disabled={local.disabled === "" || local.disabled === true}
      {...rest}
      {...styleProps(local.class, input, local.sx)}
    />
  )
}

export { Input }
