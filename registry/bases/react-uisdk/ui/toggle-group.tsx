"use client"

import * as React from "react"
import { props as styleProps } from "@kirana-style/core"
import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
} from "@ui-sdk/react/toggle"

import type { Sx } from "../../../lib/sx"
import { slotRender, slotOf } from "../../../lib/uisdk-slot"
import { toggleGroup } from "../../../styles/toggle-group.styles"
import { toggle, toggleScope } from "../../../styles/toggle.styles"
import type { ToggleVariants } from "./toggle"

type GroupContext = ToggleVariants & {
  spacing?: number | undefined
  orientation?: "horizontal" | "vertical" | undefined
}

const ToggleGroupContext = React.createContext<GroupContext>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

function ToggleGroup({
  sx,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ToggleGroupPrimitive>,
  "className" | "children" | "style"
> &
  GroupContext & { sx?: Sx | undefined } & {
    children?: React.ReactNode | undefined
  }) {
  const own = styleProps(toggleGroup.root, sx)
  return (
    <ToggleGroupPrimitive
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      orientation={orientation}
      {...props}
      render={slotRender(slotOf(props, "toggle-group"), "div", props.render)}
      {...(own.className === undefined ? {} : { className: own.className })}
      // The gap, in steps of 0.25rem, as upstream hands it down.
      style={{ "--gap": spacing, ...own.style } as React.CSSProperties}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  sx,
  variant = "default",
  size = "default",
  ...props
}: Omit<React.ComponentProps<typeof TogglePrimitive>, "className"> &
  ToggleVariants & { sx?: Sx | undefined }) {
  const context = React.useContext(ToggleGroupContext)
  const chosen = {
    variant: context.variant || variant,
    size: context.size || size,
  }
  return (
    <TogglePrimitive
      data-variant={chosen.variant}
      data-size={chosen.size}
      data-spacing={context.spacing}
      {...props}
      render={slotRender(
        slotOf(props, "toggle-group-item"),
        "button",
        props.render
      )}
      {...styleProps(toggleScope.anchor, toggle(chosen), toggleGroup.item, sx)}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
