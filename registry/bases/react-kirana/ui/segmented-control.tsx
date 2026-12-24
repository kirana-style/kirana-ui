"use client"

import * as React from "react"

import { props as styleProps } from "@kirana-style/core"
import { SegmentedControl as SegmentedControlPrimitive } from "@kirana-ui/react/segmented-control"

import type { Sx } from "../../../lib/sx"
import { segmentedControl } from "../../../styles/segmented-control.styles"
import { tabs } from "../../../styles/tabs.styles"

type SegmentedControlSize = "sm" | "default" | "lg"

const SegmentedControlContext =
  React.createContext<SegmentedControlSize>("default")

type RootProps<Value> = React.ComponentProps<
  typeof SegmentedControlPrimitive.Root<Value>
>

/**
 * One value chosen from a few: a radio group whose chosen surface slides to a new choice. The
 * primitive reports `null` only when a form's reset takes the control back to none, and that
 * reaches the caller as it is, so `onValueChange` is typed by the value alone, as a state's setter
 * is.
 */
function SegmentedControl<Value = string>({
  sx,
  size = "default",
  onValueChange,
  children,
  ...props
}: Omit<
  RootProps<Value>,
  "className" | "style" | "onValueChange" | "orientation"
> & {
  /** Heard when another item is chosen, with its value. */
  onValueChange?:
    | ((
        value: Value,
        details: Parameters<NonNullable<RootProps<Value>["onValueChange"]>>[1]
      ) => void)
    | undefined
  size?: SegmentedControlSize | undefined
  sx?: Sx | undefined
}) {
  return (
    <SegmentedControlPrimitive.Root<Value>
      data-slot="segmented-control"
      data-size={size}
      onValueChange={
        onValueChange &&
        ((value, details) => onValueChange(value as Value, details))
      }
      {...props}
      {...styleProps(tabs.list, tabs.listDefault, segmentedControl.root, sx)}
    >
      <SegmentedControlPrimitive.Indicator
        data-slot="segmented-control-indicator"
        {...styleProps(segmentedControl.indicator)}
      />
      <SegmentedControlContext.Provider value={size}>
        {children}
      </SegmentedControlContext.Provider>
    </SegmentedControlPrimitive.Root>
  )
}

function SegmentedControlItem({
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof SegmentedControlPrimitive.Item>,
  "className"
> & { sx?: Sx | undefined }) {
  const size = React.useContext(SegmentedControlContext)
  return (
    <SegmentedControlPrimitive.Item
      data-slot="segmented-control-item"
      data-size={size}
      {...props}
      {...styleProps(tabs.trigger, segmentedControl.item, sx)}
    />
  )
}

export { SegmentedControl, SegmentedControlItem }
export type { SegmentedControlSize }
