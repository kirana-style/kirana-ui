import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { IconPlaceholder } from "./icon-placeholder"
import { nativeSelect } from "../../../styles/native-select.styles"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import { withDefaults } from "../../../lib/solid2/with-defaults"

function NativeSelect(
  props: Omit<
    JSX.SelectHTMLAttributes<HTMLSelectElement>,
    "class" | "value" | "size"
  > & {
    value?: string | undefined
    size?: "sm" | "default" | undefined
    class?: string | undefined
    sx?: Sx | undefined
    children?: JSX.Element | undefined
  }
) {
  const local = withDefaults({ size: "default" } as const, props)
  const rest = omit(local, "value", "size", "class", "sx", "children")
  /** `value` on the select, as on a native one; the caller's `sx` is the wrapper's. */
  return (
    <div
      data-slot="native-select-wrapper"
      data-size={local.size}
      {...styleProps(local.class, nativeSelect.wrapper, local.sx)}
    >
      <select
        data-slot="native-select"
        data-size={local.size}
        value={local.value}
        {...rest}
        sx={nativeSelect.select}
      >
        {local.children}
      </select>
      <IconPlaceholder
        lucide="ChevronDownIcon"
        tabler="IconSelector"
        hugeicons="UnfoldMoreIcon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        aria-hidden="true"
        data-slot="native-select-icon"
        {...styleProps(nativeSelect.icon)}
      />
    </div>
  )
}

function NativeSelectOptGroup(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <optgroup
      data-slot="native-select-optgroup"
      {...rest}
      {...styleProps(local.class, nativeSelect.option, local.sx)}
    >
      {local.children}
    </optgroup>
  )
}

function NativeSelectOption(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <option
      data-slot="native-select-option"
      {...rest}
      {...styleProps(local.class, nativeSelect.option, local.sx)}
    >
      {local.children}
    </option>
  )
}

export { NativeSelect, NativeSelectOption, NativeSelectOptGroup }
