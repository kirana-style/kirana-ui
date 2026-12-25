import { Show, omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  Dialog as DialogPrimitive,
  DialogBackdrop,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
} from "@ui-sdk/solid/dialog"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import type { AsChild } from "../../../lib/solid2/element"
import { popupContainer, UisdkPart } from "../../../lib/solid2/uisdk-part"
import { sheet } from "../../../styles/sheet.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"
import { useLabels } from "../../../lib/solid2/labels-provider"

/**
 * ui-sdk's dialog, drawn as a sheet at an edge, taking Ark UI's root's props: `open` is given with `onOpenChange` called with
 * `{ open }`, as Solid's Ark UI parts take it. It renders no element; its popup renders in the
 * body, as Base UI's portal puts it.
 */
function Sheet(props: {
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
    <DialogPrimitive
      container={popupContainer()}
      {...(props.open === undefined ? {} : { open: props.open })}
      {...(props.defaultOpen === undefined
        ? {}
        : { defaultOpen: props.defaultOpen })}
      {...rest}
      onOpenChange={(open: boolean) => {
        props.onOpenChange?.({ open })
      }}
    >
      {props.children}
    </DialogPrimitive>
  )
}

function SheetClose(props: {
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <UisdkPart
      part={DialogClosePrimitive}
      slotName="sheet-close"
      tag="button"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function SheetContent(props: {
  /** The close button's name, which a screen reader announces: "Close". */
  closeLabel?: string | undefined
  side?: "top" | "right" | "bottom" | "left" | undefined
  showCloseButton?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "closeLabel",
    "side",
    "showCloseButton",
    "class",
    "sx",
    "children"
  )
  const side = () => props.side ?? "right"
  const labels = useLabels("sheet")
  return (
    <>
      <SheetOverlay />
      <UisdkPart
        part={DialogContentPrimitive}
        slotName="sheet-content"
        tag="div"
        data-side={side()}
        {...rest}
        {...styleProps(
          props.class,
          sheet.content,
          sheet.side[side()],
          props.sx
        )}
      >
        {props.children}
        <Show when={props.showCloseButton ?? true}>
          <UisdkPart
            part={DialogClosePrimitive}
            slotName="sheet-close"
            tag="button"
            asChild={(childProps) => (
              <Button
                {...childProps()}
                variant="ghost"
                size="icon-sm"
                sx={sheet.close}
              >
                <IconPlaceholder
                  lucide="XIcon"
                  tabler="IconX"
                  hugeicons="Cancel01Icon"
                  phosphor="XIcon"
                  remixicon="RiCloseLine"
                />
                <span sx={visuallyHidden}>
                  {props.closeLabel ?? labels().close}
                </span>
              </Button>
            )}
          />
        </Show>
      </UisdkPart>
    </>
  )
}

function SheetDescription(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <UisdkPart
      part={DialogDescriptionPrimitive}
      slotName="sheet-description"
      tag="p"
      {...rest}
      {...styleProps(props.class, sheet.description, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function SheetFooter(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="sheet-footer"
      {...rest}
      {...styleProps(props.class, sheet.footer, props.sx)}
    >
      {props.children}
    </div>
  )
}

function SheetHeader(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="sheet-header"
      {...rest}
      {...styleProps(props.class, sheet.header, props.sx)}
    >
      {props.children}
    </div>
  )
}

function SheetOverlay(props: {
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx")
  return (
    <UisdkPart
      part={DialogBackdrop}
      slotName="sheet-overlay"
      tag="div"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, sheet.overlay, props.sx)}
    />
  )
}

function SheetTitle(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <UisdkPart
      part={DialogTitlePrimitive}
      slotName="sheet-title"
      tag="h2"
      {...rest}
      {...styleProps(props.class, sheet.title, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function SheetTrigger(props: {
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <UisdkPart
      part={DialogTriggerPrimitive}
      slotName="sheet-trigger"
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
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetTitle,
  SheetTrigger,
}
