import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { Checkbox as CheckboxPrimitive } from "@kirana-ui/solid/checkbox"
import { asRender } from "../../../lib/solid2/element"
import { IconPlaceholder } from "./icon-placeholder"
import { checkbox } from "../../../styles/checkbox.styles"
import type { Sx } from "@kirana-style/core"
import type { AsChild } from "../../../lib/solid2/element"

/**
 * Kirana Primitives' checkbox, with Solid's Ark UI part's props: `checked` (`true`, `false` or
 * `"indeterminate"`, Kirana Primitives' `checked` and `indeterminate`), Base UI's `defaultChecked`, and
 * `onCheckedChange({ checked })`. The box holds the hidden native checkbox, so an `id` on it is
 * what a `<Label for>` beside it reaches, and `aria-invalid` marks it as upstream's demos do.
 */
function Checkbox(props: {
  id?: string | undefined
  defaultChecked?: boolean | undefined
  checked?: boolean | "indeterminate" | undefined
  onCheckedChange?:
    | ((details: { checked: boolean | "indeterminate" }) => void)
    | undefined
  asChild?: AsChild<"span"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "checked",
    "onCheckedChange",
    "asChild",
    "class",
    "sx"
  )
  return (
    <CheckboxPrimitive.Root
      render={asRender(props.asChild)}
      data-slot="checkbox"
      {...rest}
      checked={props.checked === undefined ? undefined : props.checked === true}
      indeterminate={
        props.checked === undefined
          ? (rest.indeterminate as boolean | undefined)
          : props.checked === "indeterminate"
      }
      onCheckedChange={(checked: boolean) =>
        props.onCheckedChange?.({ checked })
      }
      {...styleProps(props.class, checkbox.root, props.sx)}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        {...styleProps(checkbox.indicator)}
      >
        <IconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
