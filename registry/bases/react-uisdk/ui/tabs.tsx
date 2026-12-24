"use client"

import type { ComponentProps } from "react"

import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { props as styleProps } from "@kirana-style/core"

import type { Sx } from "../../../lib/sx"
import { slotRender, slotOf } from "../../../lib/uisdk-slot"
import { tabs } from "../../../styles/tabs.styles"

function Tabs({
  sx,
  orientation = "horizontal",
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.Tabs>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <TabsPrimitive.Tabs
      data-orientation={orientation}
      orientation={orientation}
      {...props}
      render={slotRender(slotOf(props, "tabs"), "div", props.render)}
      {...styleProps(tabs.root, sx)}
    />
  )
}

function TabsList({
  sx,
  variant = "default",
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.TabsList>, "className"> & {
  sx?: Sx | undefined
  variant?: "default" | "line" | undefined
}) {
  return (
    <TabsPrimitive.TabsList
      data-variant={variant}
      {...props}
      render={slotRender(slotOf(props, "tabs-list"), "div", props.render)}
      {...styleProps(
        tabs.list,
        variant === "line" ? tabs.listLine : tabs.listDefault,
        sx
      )}
    />
  )
}

function TabsTrigger({
  sx,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.TabsTab>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <TabsPrimitive.TabsTab
      {...props}
      render={slotRender(slotOf(props, "tabs-trigger"), "button", props.render)}
      {...styleProps(tabs.trigger, sx)}
    />
  )
}

function TabsContent({
  sx,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.TabsPanel>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <TabsPrimitive.TabsPanel
      {...props}
      render={slotRender(slotOf(props, "tabs-content"), "div", props.render)}
      {...styleProps(tabs.content, sx)}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
