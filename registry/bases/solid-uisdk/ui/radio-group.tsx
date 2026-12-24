import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  Radio,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
} from "@ui-sdk/solid/radio"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import { UisdkPart } from "../../../lib/solid2/uisdk-part"
import type { AsChild } from "../../../lib/solid2/uisdk-part"
import { radioGroup } from "../../../styles/radio-group.styles"

/**
 * ui-sdk's radio group, taking Solid's Ark UI parts' props: `value`, `defaultValue`, and
 * `onValueChange` called with `{ value }`.
 */
function RadioGroup(props: {
  defaultValue?: string | undefined
  value?: string | undefined
  onValueChange?: ((details: { value: string }) => void) | undefined
  disabled?: boolean | undefined
  asChild?: AsChild | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "onValueChange", "asChild", "class", "sx")
  return (
    <UisdkPart
      part={RadioGroupPrimitive}
      slotName="radio-group"
      asChild={props.asChild}
      {...rest}
      onValueChange={(value: string | null) =>
        props.onValueChange?.({ value: value as string })
      }
      {...styleProps(props.class, radioGroup.root, props.sx)}
    />
  )
}

/** A radio (a `button`, which a `<label for>` reaches), its dot there while checked, and ui-sdk's hidden radio beside it. */
function RadioGroupItem(props: {
  value: string
  id?: string | undefined
  disabled?: boolean | undefined
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx")
  return (
    <UisdkPart
      part={Radio}
      slotName="radio-group-item"
      tag="button"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, radioGroup.item, props.sx)}
    >
      <UisdkPart
        part={RadioIndicator}
        slotName="radio-group-indicator"
        tag="span"
        {...styleProps(radioGroup.indicator)}
      >
        <span sx={radioGroup.dot} />
      </UisdkPart>
    </UisdkPart>
  )
}

export { RadioGroup, RadioGroupItem }
