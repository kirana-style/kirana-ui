"use client"

import { createContext, use } from "react"
import type { ComponentProps, ReactNode } from "react"
import * as TooltipPrimitive from "@ui-sdk/react/tooltip"
import { props as styleProps } from "@kirana-style/core"

import type { Sx } from "../../../lib/sx"
import { popupContainer, slotRender, slotOf } from "../../../lib/uisdk-slot"
import type { BaseSide } from "../../../lib/uisdk-slot"
import { popupMotion } from "../../../styles/overlay.styles"
import { tooltip } from "../../../styles/tooltip.styles"

/**
 * Base UI's Tooltip.Provider, which ui-sdk has no part for (its tooltips open at once after another
 * on their own): the delays the tooltips inside it start with, `0` by default as upstream's site has
 * it.
 */
const Delays = createContext<{
  delay?: number | undefined
  closeDelay?: number | undefined
}>({})

function TooltipProvider({
  delay = 0,
  closeDelay,
  children,
}: {
  delay?: number | undefined
  closeDelay?: number | undefined
  children?: ReactNode | undefined
}) {
  return <Delays value={{ delay, closeDelay }}>{children}</Delays>
}

function Tooltip(props: ComponentProps<typeof TooltipPrimitive.Tooltip>) {
  const delays = use(Delays)
  return (
    <TooltipPrimitive.Tooltip
      data-slot="tooltip"
      container={popupContainer()}
      {...(delays.delay === undefined ? {} : { delay: delays.delay })}
      {...(delays.closeDelay === undefined
        ? {}
        : { closeDelay: delays.closeDelay })}
      {...props}
    />
  )
}

function TooltipTrigger(
  props: ComponentProps<typeof TooltipPrimitive.TooltipTrigger>
) {
  return (
    <TooltipPrimitive.TooltipTrigger
      {...props}
      render={slotRender(
        slotOf(props, "tooltip-trigger"),
        "button",
        props.render
      )}
    />
  )
}

function TooltipContent({
  sx,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: Omit<
  ComponentProps<typeof TooltipPrimitive.TooltipContent>,
  "className" | "children" | "side"
> & {
  sx?: Sx | undefined
  children?: ReactNode | undefined
  side?: BaseSide | undefined
}) {
  // ui-sdk's content places itself (no positioner): the positioner's styles join the content's.
  return (
    <TooltipPrimitive.TooltipContent
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      {...props}
      side={side}
      render={slotRender(slotOf(props, "tooltip-content"), "div", props.render)}
      {...styleProps(tooltip.positioner, popupMotion, tooltip.content, sx)}
    >
      {children}
      <TooltipPrimitive.TooltipArrow {...styleProps(tooltip.arrow)} />
    </TooltipPrimitive.TooltipContent>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
