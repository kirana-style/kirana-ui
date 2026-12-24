import type { ChangeDetails } from "@kirana-ui/solid"
import { SegmentedControl as SegmentedControlPrimitive } from "@kirana-ui/solid/segmented-control"
import { props as styleProps } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import { createContext, merge, omit, useContext } from "solid-js"
import type { JSX } from "@solidjs/web"

import { segmentedControl } from "../../../styles/segmented-control.styles"
import { tabs } from "../../../styles/tabs.styles"

type SegmentedControlSize = "sm" | "default" | "lg"

/** What a SegmentedControl hands its items, as React's context does: a getter, so it follows. */
const SegmentedControlContext = createContext<{
  readonly size: SegmentedControlSize
} | null>(null)

/**
 * One value chosen from a few, on Kirana Primitives' segmented control: a radio group whose chosen
 * surface slides to a new choice. Its other props are the primitive's (`disabled`, `readOnly`,
 * `name`, `required`, `loopFocus`).
 */
function SegmentedControl(props: {
  size?: SegmentedControlSize | undefined
  value?: string | null | undefined
  defaultValue?: string | null | undefined
  onValueChange?: ((value: string, details: ChangeDetails) => void) | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = merge(props, {
    get size() {
      return props.size ?? ("default" as const)
    },
  })
  const rest = omit(local, "size", "onValueChange", "class", "sx", "children")
  return (
    <SegmentedControlContext
      value={{
        get size() {
          return local.size
        },
      }}
    >
      <SegmentedControlPrimitive.Root
        data-slot="segmented-control"
        data-size={local.size}
        {...rest}
        // `null` only when a form's reset takes the control back to none.
        onValueChange={(value: unknown, details: ChangeDetails) =>
          local.onValueChange?.(value as string, details)
        }
        {...styleProps(
          local.class,
          tabs.list,
          tabs.listDefault,
          segmentedControl.root,
          local.sx
        )}
      >
        <SegmentedControlPrimitive.Indicator
          data-slot="segmented-control-indicator"
          {...styleProps(segmentedControl.indicator)}
        />
        {local.children}
      </SegmentedControlPrimitive.Root>
    </SegmentedControlContext>
  )
}

/** One choice, a radio with a `value`, which the control holds while it is chosen. */
function SegmentedControlItem(props: {
  value: string
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "value", "class", "sx", "children")
  const context = useContext(SegmentedControlContext)
  return (
    <SegmentedControlPrimitive.Item
      data-slot="segmented-control-item"
      data-size={context?.size ?? "default"}
      value={props.value}
      {...rest}
      {...styleProps(
        props.class,
        tabs.trigger,
        segmentedControl.item,
        props.sx
      )}
    >
      {props.children}
    </SegmentedControlPrimitive.Item>
  )
}

export { SegmentedControl, SegmentedControlItem }
export type { SegmentedControlSize }
