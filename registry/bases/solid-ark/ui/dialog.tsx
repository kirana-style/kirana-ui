import { Show, mergeProps, splitProps } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  DialogBackdrop,
  DialogCloseTrigger,
  DialogContent as ArkDialogContent,
  DialogDescription as ArkDialogDescription,
  DialogPositioner,
  DialogRoot,
  DialogTitle as ArkDialogTitle,
  DialogTrigger as ArkDialogTrigger,
} from "@ark-ui/solid"
import { Portal } from "solid-js/web"
import { IconPlaceholder } from "./icon-placeholder"
import { dialog } from "../../../styles/dialog.styles"
import { backdropMotion, modalMotion } from "../../../styles/overlay.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import type { JSX } from "solid-js"
import type { Sx } from "@kirana-style/core"
import type {
  DialogBackdropProps,
  DialogCloseTriggerProps,
  DialogTriggerProps,
} from "@ark-ui/solid"
import { useLabels } from "../../../lib/solid/labels-provider"

function Dialog(props: {
  children?: JSX.Element | undefined
  [attribute: string]: unknown
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const [local, rest] = splitProps(props, ["children", "sx", "class"])
  return (
    <DialogRoot lazyMount unmountOnExit {...rest}>
      {local.children}
    </DialogRoot>
  )
}

function DialogClose(props: {
  asChild?: DialogCloseTriggerProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "asChild",
    "class",
    "sx",
    "children",
  ])
  return (
    <DialogCloseTrigger
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="dialog-close"
      {...rest}
      {...styleProps(local.class, local.sx)}
    >
      {local.children}
    </DialogCloseTrigger>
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
  const [local, rest] = splitProps(
    mergeProps({ showCloseButton: true } as const, props),
    ["closeLabel", "showCloseButton", "class", "sx", "children"]
  )
  const labels = useLabels("dialog")
  return (
    <Portal>
      <DialogOverlay />
      <DialogPositioner>
        <ArkDialogContent
          data-slot="dialog-content"
          {...rest}
          {...styleProps(local.class, modalMotion, dialog.content, local.sx)}
        >
          {local.children}
          <Show when={local.showCloseButton}>
            <>
              <DialogCloseTrigger
                data-slot="dialog-close"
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
                      {local.closeLabel ?? labels().close}
                    </span>
                  </Button>
                )}
              />
            </>
          </Show>
        </ArkDialogContent>
      </DialogPositioner>
    </Portal>
  )
}

function DialogDescription(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <ArkDialogDescription
      asChild={(childProps) => (
        <p
          {...childProps()}
          data-slot="dialog-description"
          {...rest}
          {...styleProps(
            childProps().class,
            local.class,
            dialog.description,
            local.sx
          )}
        >
          {local.children}
        </p>
      )}
    />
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
  const [local, rest] = splitProps(
    mergeProps({ showCloseButton: false } as const, props),
    ["closeLabel", "showCloseButton", "class", "sx", "children"]
  )
  const labels = useLabels("dialog")
  return (
    <div
      data-slot="dialog-footer"
      {...rest}
      {...styleProps(local.class, dialog.footer, local.sx)}
    >
      {local.children}
      <Show when={local.showCloseButton}>
        <>
          <DialogCloseTrigger
            asChild={(childProps) => (
              <Button {...childProps()} variant="outline">
                {local.closeLabel ?? labels().close}
              </Button>
            )}
          />
        </>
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
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <div
      data-slot="dialog-header"
      {...rest}
      {...styleProps(local.class, dialog.header, local.sx)}
    >
      {local.children}
    </div>
  )
}

function DialogOverlay(props: {
  asChild?: DialogBackdropProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["asChild", "class", "sx"])
  return (
    <DialogBackdrop
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="dialog-overlay"
      {...rest}
      {...styleProps(local.class, backdropMotion, dialog.overlay, local.sx)}
    />
  )
}

function DialogTitle(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <ArkDialogTitle
      data-slot="dialog-title"
      {...rest}
      {...styleProps(local.class, dialog.title, local.sx)}
    >
      {local.children}
    </ArkDialogTitle>
  )
}

function DialogTrigger(props: {
  asChild?: DialogTriggerProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "asChild",
    "class",
    "sx",
    "children",
  ])
  return (
    <ArkDialogTrigger
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="dialog-trigger"
      {...rest}
      {...styleProps(local.class, local.sx)}
    >
      {local.children}
    </ArkDialogTrigger>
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
