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
import { dialog } from "../../../styles/dialog.styles"
import { backdropMotion, modalMotion } from "../../../styles/overlay.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"
import { useLabels } from "../../../lib/solid2/labels-provider"

/**
 * ui-sdk's dialog, taking Ark UI's root's props: `open` is given with `onOpenChange` called with
 * `{ open }`, as Solid's Ark UI parts take it. It renders no element; its popup renders in the
 * body, as Base UI's portal puts it.
 */
function Dialog(props: {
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

function DialogClose(props: {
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
      slotName="dialog-close"
      tag="button"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function DialogContent(props: {
  /** The close button's name, which a screen reader announces: "Close". */
  closeLabel?: string | undefined
  showCloseButton?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "closeLabel",
    "showCloseButton",
    "class",
    "sx",
    "children"
  )
  const labels = useLabels("dialog")
  return (
    <>
      <DialogOverlay />
      <UisdkPart
        part={DialogContentPrimitive}
        slotName="dialog-content"
        tag="div"
        {...rest}
        {...styleProps(props.class, modalMotion, dialog.content, props.sx)}
      >
        {props.children}
        <Show when={props.showCloseButton ?? true}>
          <UisdkPart
            part={DialogClosePrimitive}
            slotName="dialog-close"
            tag="button"
            asChild={(childProps) => (
              <Button
                {...childProps()}
                variant="ghost"
                size="icon-sm"
                sx={dialog.close}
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

function DialogDescription(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <UisdkPart
      part={DialogDescriptionPrimitive}
      slotName="dialog-description"
      tag="p"
      {...rest}
      {...styleProps(props.class, dialog.description, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function DialogFooter(props: {
  /** The close button's text: "Close". */
  closeLabel?: string | undefined
  showCloseButton?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "closeLabel",
    "showCloseButton",
    "class",
    "sx",
    "children"
  )
  const labels = useLabels("dialog")
  return (
    <div
      data-slot="dialog-footer"
      {...rest}
      {...styleProps(props.class, dialog.footer, props.sx)}
    >
      {props.children}
      <Show when={props.showCloseButton}>
        <UisdkPart
          part={DialogClosePrimitive}
          slotName="dialog-close"
          tag="button"
          asChild={(childProps) => (
            <Button {...childProps()} variant="outline">
              {props.closeLabel ?? labels().close}
            </Button>
          )}
        />
      </Show>
    </div>
  )
}

function DialogHeader(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="dialog-header"
      {...rest}
      {...styleProps(props.class, dialog.header, props.sx)}
    >
      {props.children}
    </div>
  )
}

function DialogOverlay(props: {
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx")
  return (
    <UisdkPart
      part={DialogBackdrop}
      slotName="dialog-overlay"
      tag="div"
      asChild={props.asChild}
      {...rest}
      {...styleProps(props.class, backdropMotion, dialog.overlay, props.sx)}
    />
  )
}

function DialogTitle(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <UisdkPart
      part={DialogTitlePrimitive}
      slotName="dialog-title"
      tag="h2"
      {...rest}
      {...styleProps(props.class, dialog.title, props.sx)}
    >
      {props.children}
    </UisdkPart>
  )
}

function DialogTrigger(props: {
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
      slotName="dialog-trigger"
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
}
