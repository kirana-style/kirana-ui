"use client"

import * as React from "react"
import { props as styleProps } from "@kirana-style/core"

import { Button, LinkButton } from "./button"
import { IconPlaceholder } from "../../../icons/icon-placeholder"
import { useLabels } from "../../../lib/labels-provider"
import type { Sx } from "../../../lib/sx"
import { pagination } from "../../../styles/pagination.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

function Pagination({
  sx,
  label,
  ...props
}: Omit<React.ComponentProps<"nav">, "className"> & {
  sx?: Sx | undefined
  /** The navigation landmark's name, which a screen reader announces: "pagination". */
  label?: string | undefined
}) {
  const labels = useLabels("pagination")
  return (
    <nav
      role="navigation"
      aria-label={label ?? labels.label}
      data-slot="pagination"
      {...props}
      sx={[pagination.root, sx]}
    />
  )
}

function PaginationContent({
  sx,
  ...props
}: Omit<React.ComponentProps<"ul">, "className"> & { sx?: Sx | undefined }) {
  return (
    <ul
      data-slot="pagination-content"
      {...props}
      sx={[pagination.content, sx]}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

/**
 * A link's props but `render`: a page's link draws a link or a button, and a render function is
 * written for one element.
 */
type PaginationLinkProps = {
  isActive?: boolean | undefined
} & Omit<React.ComponentProps<typeof LinkButton>, "variant" | "render">

/**
 * A page's link: React Aria's link given an `href`, and without one its button, which goes nowhere
 * and still takes focus, drawn the same. Its props are a link's either way.
 */
function PaginationLink({
  sx,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  const own = {
    variant: isActive ? ("outline" as const) : ("ghost" as const),
    size,
    sx,
    ...(isActive ? { "aria-current": "page" as const } : {}),
    "data-slot": "pagination-link",
    "data-active": isActive,
  }
  return props.href === undefined ? (
    <Button {...own} {...(props as React.ComponentProps<typeof Button>)} />
  ) : (
    <LinkButton {...own} {...props} />
  )
}

function PaginationPrevious({
  sx,
  text,
  label,
  ...props
}: React.ComponentProps<typeof PaginationLink> & {
  /** The words the link shows: "Previous". */
  text?: string | undefined
  /** The link's name, which a screen reader announces: "Go to previous page". */
  label?: string | undefined
}) {
  const labels = useLabels("pagination")
  return (
    <PaginationLink
      aria-label={label ?? labels.previousLabel}
      size="default"
      sx={[pagination.previous, sx]}
      {...props}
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
      <span sx={pagination.text}>{text ?? labels.previous}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  sx,
  text,
  label,
  ...props
}: React.ComponentProps<typeof PaginationLink> & {
  /** The words the link shows: "Next". */
  text?: string | undefined
  /** The link's name, which a screen reader announces: "Go to next page". */
  label?: string | undefined
}) {
  const labels = useLabels("pagination")
  return (
    <PaginationLink
      aria-label={label ?? labels.nextLabel}
      size="default"
      sx={[pagination.next, sx]}
      {...props}
    >
      <span sx={pagination.text}>{text ?? labels.next}</span>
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

function PaginationEllipsis({
  sx,
  label,
  ...props
}: Omit<React.ComponentProps<"span">, "className"> & {
  sx?: Sx | undefined
  /** The hidden text for the pages left out: "More pages". */
  label?: string | undefined
}) {
  const labels = useLabels("pagination")
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      {...props}
      sx={[pagination.ellipsis, sx]}
    >
      <IconPlaceholder
        lucide="MoreHorizontalIcon"
        tabler="IconDots"
        hugeicons="MoreHorizontalCircle01Icon"
        phosphor="DotsThreeIcon"
        remixicon="RiMoreLine"
      />
      <span sx={visuallyHidden}>{label ?? labels.more}</span>
    </span>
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
