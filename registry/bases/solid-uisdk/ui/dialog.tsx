import { Show, createContext, omit, useContext } from "solid-js"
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
import { applyRef } from "@solidjs/web"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import type { AsChild } from "../../../lib/solid2/element"
import {
  endScrollAnimations,
  popupContainer,
  UisdkPart,
} from "../../../lib/solid2/uisdk-part"
import { dialog } from "../../../styles/dialog.styles"
import { backdropMotion, modalMotion } from "../../../styles/overlay.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"

/** The open dialog's content, whose scroll-driven animations end as it closes (LF-024). */
type ContentHolder = { el: HTMLElement | null }

const ContentContext = createContext<ContentHolder | null>(null)

/**
 * ui-sdk's dialog, taking Ark UI's root's props: `open` is given with `onOpenChange` called with
 * `{ open }`, as Solid's Ark UI parts take it. It renders no element; its popup renders in the
 * body, as Base UI's portal puts it, and as it closes its content's scroll-driven animations end
 * (LF-024).
 */
function Dialog(props: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (details: { open: boolean }) => void
  children?: JSX.Element
  [attribute: string]: unknown
  sx?: Sx
  class?: string
}) {
  const rest = omit(props, "onOpenChange", "children", "sx", "class")
  const content: ContentHolder = { el: null }
  return (
    <ContentContext value={content}>
      <DialogPrimitive
        container={popupContainer()}
        {...rest}
        onOpenChange={(open: boolean) => {
          // Before ui-sdk gathers what its exit waits for.
          if (!open) endScrollAnimations(content.el)
          props.onOpenChange?.({ open })
        }}
      >
        {props.children}
      </DialogPrimitive>
    </ContentContext>
  )
}

function DialogClose(props: {
  asChild?: AsChild<"button">
  class?: string
  sx?: Sx
  children?: JSX.Element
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
  showCloseButton?: boolean
  class?: string
  sx?: Sx
  children?: JSX.Element
  [attribute: string]: unknown
}) {
  const rest = omit(props, "showCloseButton", "class", "sx", "children", "ref")
  const content = useContext(ContentContext)
  return (
    <>
      <DialogOverlay />
      <UisdkPart
        part={DialogContentPrimitive}
        slotName="dialog-content"
        tag="div"
        // Read as the element arrives, never while the part renders: an array built in the body
        // reads the caller's ref untracked (Solid 2's `STRICT_READ_UNTRACKED`). `applyRef`'s type
        // takes only callbacks (LF-053).
        ref={(el: HTMLElement) => {
          if (content) content.el = el
          applyRef([props.ref] as ((element: HTMLElement) => void)[], el)
        }}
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
                <span sx={visuallyHidden}>Close</span>
              </Button>
            )}
          />
        </Show>
      </UisdkPart>
    </>
  )
}

function DialogDescription(props: {
  class?: string
  sx?: Sx
  children?: JSX.Element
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
  showCloseButton?: boolean
  class?: string
  sx?: Sx
  children?: JSX.Element
  [attribute: string]: unknown
}) {
  const rest = omit(props, "showCloseButton", "class", "sx", "children")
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
              Close
            </Button>
          )}
        />
      </Show>
    </div>
  )
}

function DialogHeader(props: {
  class?: string
  sx?: Sx
  children?: JSX.Element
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
  asChild?: AsChild<"div">
  class?: string
  sx?: Sx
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
  class?: string
  sx?: Sx
  children?: JSX.Element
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
  asChild?: AsChild<"button">
  class?: string
  sx?: Sx
  children?: JSX.Element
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
