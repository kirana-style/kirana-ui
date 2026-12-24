import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  Popover as PopoverPrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/solid/popover"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import type { AsChild } from "../../../lib/solid2/element"
import { popupContainer, UisdkPart } from "../../../lib/solid2/uisdk-part"
import { popupMotion } from "../../../styles/overlay.styles"
import { popover } from "../../../styles/popover.styles"

/**
 * ui-sdk's popover, taking Ark UI's root's props: `open` is given with `onOpenChange` called with
 * `{ open }`, as Solid's Ark UI parts take it. It renders no element; its popup renders in the
 * body, as Base UI's portal puts it.
 */
function Popover(props: {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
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
    "onOpenChange",
    "children",
    "sx",
    "class"
  )
  return (
    <PopoverPrimitive
      container={popupContainer()}
      {...(props.open === undefined ? {} : { open: props.open })}
      {...(props.defaultOpen === undefined
        ? {}
        : { defaultOpen: props.defaultOpen })}
      {...rest}
      onOpenChange={(open: boolean) => props.onOpenChange?.({ open })}
    >
      {props.children}
    </PopoverPrimitive>
  )
}

function PopoverContent(props: {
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
      part={PopoverContentPrimitive}
      slotName="popover-content"
      tag="div"
      side={props.side ?? "bottom"}
      sideOffset={props.sideOffset ?? 4}
      align={props.align ?? "center"}
      alignOffset={props.alignOffset ?? 0}
      {...rest}
      {...styleProps(
        props.class,
        popover.positioner,
        popupMotion,
        popover.content,
        props.sx
      )}
    >
      {props.children}
    </UisdkPart>
  )
}

function PopoverDescription(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <UisdkPart
      part={PopoverDescriptionPrimitive}
      slotName="popover-description"
      tag="p"
      {...rest}
      {...styleProps(props.class, popover.description, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function PopoverHeader(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="popover-header"
      {...rest}
      {...styleProps(props.class, popover.header, props.sx)}
    >
      {props.children}
    </div>
  )
}

function PopoverTitle(props: {
  asChild?: AsChild<"h2"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <UisdkPart
      part={PopoverTitlePrimitive}
      slotName="popover-title"
      tag="h2"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, popover.title, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function PopoverTrigger(props: {
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <UisdkPart
      part={PopoverTriggerPrimitive}
      slotName="popover-trigger"
      tag="button"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
