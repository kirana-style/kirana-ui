"use client"

import { props as styleProps } from "@kirana-style/core"
import type { ComponentProps } from "react"
import * as RadioPrimitive from "@ui-sdk/react/radio"

import type { Sx } from "../../../lib/sx"
import { slotRender, slotOf } from "../../../lib/uisdk-slot"
import { radioGroup } from "../../../styles/radio-group.styles"

type GroupProps = ComponentProps<typeof RadioPrimitive.RadioGroup>

/**
 * Base UI's RadioGroup's props, whose value is the caller's type (a form's field hands its own
 * setter), where ui-sdk's is a string or null.
 */
function RadioGroup<Value extends string = string>({
  sx,
  value,
  defaultValue,
  onValueChange,
  ...props
}: Omit<
  GroupProps,
  "className" | "value" | "defaultValue" | "onValueChange"
> & {
  sx?: Sx | undefined
  value?: Value | undefined
  defaultValue?: Value | undefined
  onValueChange?:
    | ((
        value: Value,
        details: Parameters<NonNullable<GroupProps["onValueChange"]>>[1]
      ) => void)
    | undefined
}) {
  return (
    <RadioPrimitive.RadioGroup
      {...(value === undefined ? {} : { value })}
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...(onValueChange === undefined
        ? {}
        : {
            onValueChange: (next, details) =>
              onValueChange(next as Value, details),
          })}
      {...props}
      render={slotRender(slotOf(props, "radio-group"), "div", props.render)}
      {...styleProps(radioGroup.root, sx)}
    />
  )
}

function RadioGroupItem({
  sx,
  ...props
}: Omit<ComponentProps<typeof RadioPrimitive.Radio>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <RadioPrimitive.Radio
      {...props}
      render={slotRender(
        slotOf(props, "radio-group-item"),
        "button",
        props.render
      )}
      {...styleProps(radioGroup.item, sx)}
    >
      <RadioPrimitive.RadioIndicator
        {...styleProps(radioGroup.indicator)}
        render={slotRender("radio-group-indicator", "span")}
      >
        <span sx={radioGroup.dot} />
      </RadioPrimitive.RadioIndicator>
    </RadioPrimitive.Radio>
  )
}

export { RadioGroup, RadioGroupItem }
