import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { breadcrumb } from "../../../styles/breadcrumb.styles"
import { IconPlaceholder } from "./icon-placeholder"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { useLabels } from "../../../lib/solid2/labels-provider"
import { Primitive } from "@kirana-ui/solid/primitive"
import { asRender } from "../../../lib/solid2/element"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { AsChild } from "../../../lib/solid2/element"

function Breadcrumb(props: {
  /** The navigation landmark's name, which a screen reader announces: "breadcrumb". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "label", "class", "sx", "children")
  const labels = useLabels("breadcrumb")
  return (
    <nav
      data-slot="breadcrumb"
      aria-label={local.label ?? labels().label}
      {...rest}
      {...styleProps(local.class, local.sx)}
    >
      {local.children}
    </nav>
  )
}

function BreadcrumbEllipsis(props: {
  /** The hidden text for the pages left out: "More". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "label", "class", "sx")
  const labels = useLabels("breadcrumb")
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      {...rest}
      {...styleProps(local.class, breadcrumb.ellipsis, local.sx)}
    >
      <IconPlaceholder
        lucide="MoreHorizontalIcon"
        tabler="IconDots"
        hugeicons="MoreHorizontalCircle01Icon"
        phosphor="DotsThreeIcon"
        remixicon="RiMoreLine"
      />
      <span sx={visuallyHidden}>{local.label ?? labels().more}</span>
    </span>
  )
}

function BreadcrumbItem(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <li
      data-slot="breadcrumb-item"
      {...rest}
      {...styleProps(local.class, breadcrumb.item, local.sx)}
    >
      {local.children}
    </li>
  )
}

function BreadcrumbLink(props: {
  asChild?: AsChild<"a"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <Primitive
      as="a"
      data-slot="breadcrumb-link"
      {...rest}
      {...styleProps(local.class, breadcrumb.link, local.sx)}
      render={asRender(local.asChild)}
    >
      {local.children}
    </Primitive>
  )
}

function BreadcrumbList(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <ol
      data-slot="breadcrumb-list"
      {...rest}
      {...styleProps(local.class, breadcrumb.list, local.sx)}
    >
      {local.children}
    </ol>
  )
}

function BreadcrumbPage(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      {...rest}
      {...styleProps(local.class, breadcrumb.page, local.sx)}
    >
      {local.children}
    </span>
  )
}

function BreadcrumbSeparator(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      {...rest}
      {...styleProps(local.class, breadcrumb.separator, local.sx)}
    >
      {local.children ? (
        local.children
      ) : (
        <IconPlaceholder
          lucide="ChevronRightIcon"
          tabler="IconChevronRight"
          hugeicons="ArrowRight01Icon"
          phosphor="CaretRightIcon"
          remixicon="RiArrowRightSLine"
        />
      )}
    </li>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
