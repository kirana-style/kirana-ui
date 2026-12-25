import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { pagination } from "../../../styles/pagination.styles"
import { IconPlaceholder } from "./icon-placeholder"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { useLabels } from "../../../lib/solid2/labels-provider"
import { Button } from "./button"
import { Dynamic } from "@solidjs/web"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { button } from "../../../styles/button.styles"
import { withDefaults } from "../../../lib/solid2/with-defaults"

function Pagination(props: {
  /** The navigation landmark's name, which a screen reader announces: "pagination". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "label", "class", "sx", "children")
  const labels = useLabels("pagination")
  return (
    <nav
      role="navigation"
      aria-label={local.label ?? labels().label}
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
  /** The hidden text for the pages left out: "More pages". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "label", "class", "sx")
  const labels = useLabels("pagination")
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
      <span sx={visuallyHidden}>{local.label ?? labels().more}</span>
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
  /** The words the link shows: "Next". */
  text?: string | undefined
  /** The link's name, which a screen reader announces: "Go to next page". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "text", "label", "class", "sx")
  const labels = useLabels("pagination")
  return (
    <PaginationLink
      aria-label={local.label ?? labels().nextLabel}
      size="default"
      {...rest}
      class={local.class}
      sx={[pagination.next, local.sx]}
    >
      <span sx={pagination.text}>{local.text ?? labels().next}</span>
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
  /** The words the link shows: "Previous". */
  text?: string | undefined
  /** The link's name, which a screen reader announces: "Go to previous page". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "text", "label", "class", "sx")
  const labels = useLabels("pagination")
  return (
    <PaginationLink
      aria-label={local.label ?? labels().previousLabel}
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
      <span sx={pagination.text}>{local.text ?? labels().previous}</span>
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
