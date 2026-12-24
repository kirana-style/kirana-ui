import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { attachment } from "../../../styles/attachment.styles"
import { Button } from "./button"
import { Primitive } from "@kirana-ui/solid/primitive"
import { asRender } from "../../../lib/solid2/element"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { AsChild } from "../../../lib/solid2/element"
import type { button } from "../../../styles/button.styles"
import { withDefaults } from "../../../lib/solid2/with-defaults"

function Attachment(props: {
  state?: "idle" | "uploading" | "processing" | "error" | "done" | undefined
  size?: "default" | "sm" | "xs" | undefined
  orientation?: "horizontal" | "vertical" | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { state: "done", size: "default", orientation: "horizontal" } as const,
    props
  )
  const rest = omit(
    local,
    "state",
    "size",
    "orientation",
    "class",
    "sx",
    "children"
  )
  return (
    <div
      data-slot="attachment"
      data-state={local.state}
      data-size={local.size}
      data-orientation={local.orientation}
      {...rest}
      {...styleProps(local.class, attachment.root, local.sx)}
    >
      {local.children}
    </div>
  )
}

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

function AttachmentAction(props: {
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { variant: "ghost", size: "icon-xs" } as const,
    props
  )
  const rest = omit(local, "variant", "size", "class", "sx", "children")
  return (
    <Button
      data-slot="attachment-action"
      variant={local.variant}
      size={local.size}
      {...rest}
      class={local.class}
      sx={[local.sx]}
    >
      {local.children}
    </Button>
  )
}

function AttachmentActions(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="attachment-actions"
      {...rest}
      {...styleProps(local.class, attachment.actions, local.sx)}
    >
      {local.children}
    </div>
  )
}

function AttachmentContent(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="attachment-content"
      {...rest}
      {...styleProps(local.class, attachment.content, local.sx)}
    >
      {local.children}
    </div>
  )
}

function AttachmentDescription(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <span
      data-slot="attachment-description"
      {...rest}
      {...styleProps(local.class, attachment.description, local.sx)}
    >
      {local.children}
    </span>
  )
}

function AttachmentGroup(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="attachment-group"
      {...rest}
      {...styleProps(local.class, attachment.group, local.sx)}
    >
      {local.children}
    </div>
  )
}

function AttachmentMedia(props: {
  variant?: "icon" | "image" | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ variant: "icon" } as const, props)
  const rest = omit(local, "variant", "class", "sx", "children")
  return (
    <div
      data-slot="attachment-media"
      data-variant={local.variant}
      {...rest}
      {...styleProps(
        local.class,
        attachment.media,
        local.variant === "image" && attachment.mediaImage,
        local.sx
      )}
    >
      {local.children}
    </div>
  )
}

function AttachmentTitle(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <span
      data-slot="attachment-title"
      {...rest}
      {...styleProps(
        local.class,
        attachment.title,
        attachment.titleWorking,
        local.sx
      )}
    >
      {local.children}
    </span>
  )
}

function AttachmentTrigger(props: {
  type?: "button" | "submit" | "reset" | undefined
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "asChild", "type", "class", "sx", "children")
  return (
    <Primitive
      as="button"
      data-slot="attachment-trigger"
      type={local.asChild ? local.type : (local.type ?? "button")}
      {...rest}
      {...styleProps(local.class, attachment.trigger, local.sx)}
      render={asRender(local.asChild)}
    >
      {local.children}
    </Primitive>
  )
}

export {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
}
