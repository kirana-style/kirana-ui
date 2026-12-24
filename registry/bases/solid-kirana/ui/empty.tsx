import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { empty } from "../../../styles/empty.styles"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import { withDefaults } from "../../../lib/solid2/with-defaults"

function Empty(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="empty"
      {...rest}
      {...styleProps(local.class, empty.root, local.sx)}
    >
      {local.children}
    </div>
  )
}

function EmptyContent(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="empty-content"
      {...rest}
      {...styleProps(local.class, empty.content, local.sx)}
    >
      {local.children}
    </div>
  )
}

function EmptyDescription(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="empty-description"
      {...rest}
      {...styleProps(local.class, empty.description, local.sx)}
    >
      {local.children}
    </div>
  )
}

function EmptyHeader(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="empty-header"
      {...rest}
      {...styleProps(local.class, empty.header, local.sx)}
    >
      {local.children}
    </div>
  )
}

type MediaVariants = NonNullable<Parameters<typeof empty.media>[0]>

function EmptyMedia(props: {
  variant?: MediaVariants["variant"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ variant: "default" } as const, props)
  const rest = omit(local, "variant", "class", "sx", "children")
  return (
    <div
      data-slot="empty-icon"
      data-variant={local.variant}
      {...rest}
      {...styleProps(
        local.class,
        empty.media({ variant: local.variant }),
        local.sx
      )}
    >
      {local.children}
    </div>
  )
}

function EmptyTitle(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="empty-title"
      {...rest}
      {...styleProps(local.class, empty.title, local.sx)}
    >
      {local.children}
    </div>
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
}
