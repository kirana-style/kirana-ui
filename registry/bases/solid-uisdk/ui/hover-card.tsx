import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  HoverCard as HoverCardPrimitive,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
} from "@ui-sdk/solid/hover-card"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import type { AsChild } from "../../../lib/solid2/element"
import { popupContainer, UisdkPart } from "../../../lib/solid2/uisdk-part"
import { hoverCard } from "../../../styles/hover-card.styles"
import { popupMotion } from "../../../styles/overlay.styles"

/**
 * ui-sdk's hover card, taking Ark UI's root's props: `openDelay` and `closeDelay` are its `delay`
 * and `closeDelay`. `open` is given with `onOpenChange` called with `{ open }`, as Solid's Ark UI
 * parts take it. It renders no element; its popup renders in the body, as Base UI's portal puts it.
 */
function HoverCard(props: {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  openDelay?: number | undefined
  closeDelay?: number | undefined
  onOpenChange?: ((details: { open: boolean }) => void) | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const rest = omit(
    props,
    "open",
    "defaultOpen",
    "openDelay",
    "closeDelay",
    "onOpenChange",
    "children",
    "sx",
    "class"
  )
  return (
    <HoverCardPrimitive
      container={popupContainer()}
      {...(props.openDelay === undefined ? {} : { delay: props.openDelay })}
      {...(props.closeDelay === undefined
        ? {}
        : { closeDelay: props.closeDelay })}
      {...(props.open === undefined ? {} : { open: props.open })}
      {...(props.defaultOpen === undefined
        ? {}
        : { defaultOpen: props.defaultOpen })}
      {...rest}
      onOpenChange={(open: boolean) => props.onOpenChange?.({ open })}
    >
      {props.children}
    </HoverCardPrimitive>
  )
}

function HoverCardContent(props: {
  // Declared here, not imported: Vue resolves an imported props type through TypeScript's
  // JavaScript API, which TypeScript 7 does not have.
  side?:
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "inline-start"
    | "inline-end"
    | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "side",
    "sideOffset",
    "align",
    "alignOffset",
    "class",
    "sx",
    "children"
  )
  return (
    <UisdkPart
      part={HoverCardContentPrimitive}
      slotName="hover-card-content"
      tag="div"
      side={props.side ?? "bottom"}
      sideOffset={props.sideOffset ?? 4}
      align={props.align ?? "center"}
      alignOffset={props.alignOffset ?? 4}
      {...rest}
      {...styleProps(
        props.class,
        hoverCard.positioner,
        popupMotion,
        hoverCard.content,
        props.sx
      )}
    >
      {props.children}
    </UisdkPart>
  )
}

function HoverCardTrigger(props: {
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <UisdkPart
      part={HoverCardTriggerPrimitive}
      slotName="hover-card-trigger"
      tag="a"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
