import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { pagination } from "../../../styles/pagination.styles"
import { IconPlaceholder } from "./icon-placeholder"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import { Dynamic } from "@solidjs/web"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { button } from "../../../styles/button.styles"
import { withDefaults } from "../../../lib/solid2/with-defaults"

function Pagination(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      {...rest}
      {...styleProps(local.class, pagination.root, local.sx)}
    >
      {local.children}
    </nav>
  )
}

function PaginationContent(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <ul
      data-slot="pagination-content"
      {...rest}
      {...styleProps(local.class, pagination.content, local.sx)}
    >
      {local.children}
    </ul>
  )
}

function PaginationEllipsis(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx")
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      {...rest}
      {...styleProps(local.class, pagination.ellipsis, local.sx)}
    >
      <IconPlaceholder
        lucide="MoreHorizontalIcon"
        tabler="IconDots"
        hugeicons="MoreHorizontalCircle01Icon"
        phosphor="DotsThreeIcon"
        remixicon="RiMoreLine"
      />
      <span sx={visuallyHidden}>More pages</span>
    </span>
  )
}

function PaginationItem(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <li
      data-slot="pagination-item"
      {...rest}
      {...styleProps(local.class, local.sx)}
    >
      {local.children}
    </li>
  )
}

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

function PaginationLink(props: {
  isActive?: boolean | undefined
  size?: ButtonVariants["size"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ isActive: false, size: "icon" } as const, props)
  const rest = omit(local, "isActive", "size", "class", "sx", "children")
  // A page's link is an `<a>` given an `href`, and without one a button, which goes nowhere and
  // still takes focus, drawn the same.
  const tag = () => (props.href === undefined ? "button" : "a")
  return (
    <Button
      variant={local.isActive ? "outline" : "ghost"}
      size={local.size}
      labelText={false}
      nativeButton={tag() === "button"}
      class={local.class}
      sx={[local.sx]}
      asChild={(childProps) => (
        <Dynamic
          component={tag()}
          {...childProps()}
          type={tag() === "button" ? "button" : undefined}
          aria-current={local.isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={local.isActive || undefined}
          {...rest}
        >
          {local.children}
        </Dynamic>
      )}
    />
  )
}

function PaginationNext(props: {
  text?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ text: "Next" } as const, props)
  const rest = omit(local, "text", "class", "sx")
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      {...rest}
      class={local.class}
      sx={[pagination.next, local.sx]}
    >
      <span sx={pagination.text}>{local.text}</span>
      <IconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        data-icon="inline-end"
        {...styleProps(pagination.flip)}
      />
    </PaginationLink>
  )
}

function PaginationPrevious(props: {
  text?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ text: "Previous" } as const, props)
  const rest = omit(local, "text", "class", "sx")
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      {...rest}
      class={local.class}
      sx={[pagination.previous, local.sx]}
    >
      <IconPlaceholder
        lucide="ChevronLeftIcon"
        tabler="IconChevronLeft"
        hugeicons="ArrowLeft01Icon"
        phosphor="CaretLeftIcon"
        remixicon="RiArrowLeftSLine"
        data-icon="inline-start"
        {...styleProps(pagination.flip)}
      />
      <span sx={pagination.text}>{local.text}</span>
    </PaginationLink>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
