import { createSignal, omit, untrack } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { Menu } from "@kirana-ui/solid/menu"
import { Menubar as MenubarPrimitive } from "@kirana-ui/solid/menubar"
import { asRender } from "../../../lib/solid2/element"
import { IconPlaceholder } from "./icon-placeholder"
import { menuRowBase } from "../../../styles/menu.styles"
import { menubar } from "../../../styles/menubar.styles"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { AsChild } from "../../../lib/solid2/element"

/** A popup's side, as Base UI names it: `inline-start` and `inline-end` follow the direction. */
type Side = "top" | "right" | "bottom" | "left" | "inline-start" | "inline-end"

/** Kirana Primitives' menubar: a row of menus, each `MenubarMenu` one of its items. */
function Menubar(props: {
  loopFocus?: boolean | undefined
  disabled?: boolean | undefined
  orientation?: "horizontal" | "vertical" | undefined
  modal?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <MenubarPrimitive
      data-slot="menubar"
      {...rest}
      {...styleProps(props.class, menubar.root, props.sx)}
    >
      {props.children}
    </MenubarPrimitive>
  )
}

/** One of the bar's menus, DropdownMenu's and taking its props. It renders no element. */
function MenubarMenu(props: {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((details: { open: boolean }) => void) | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "children")
  return <DropdownMenu {...rest}>{props.children}</DropdownMenu>
}

function MenubarPortal(props: { children?: JSX.Element | undefined }) {
  // Upstream's portal around the content. The content here draws its own portal, so this only
  // passes its children through, for markup written for both.
  return <>{props.children}</>
}

function MenubarGroup(props: {
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "children")
  return (
    <DropdownMenuGroup data-slot="menubar-group" {...rest}>
      {props.children}
    </DropdownMenuGroup>
  )
}

function MenubarTrigger(props: {
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <DropdownMenuTrigger
      data-slot="menubar-trigger"
      {...rest}
      class={props.class}
      sx={[menubar.trigger, props.sx]}
    >
      {props.children}
    </DropdownMenuTrigger>
  )
}

function MenubarContent(props: {
  side?: Side | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "sideOffset",
    "align",
    "alignOffset",
    "class",
    "sx",
    "children"
  )
  return (
    <DropdownMenuContent
      data-slot="menubar-content"
      sideOffset={props.sideOffset ?? 8}
      align={props.align ?? "start"}
      alignOffset={props.alignOffset ?? -4}
      {...rest}
      class={props.class}
      sx={[menubar.content, props.sx]}
    >
      {props.children}
    </DropdownMenuContent>
  )
}

function MenubarItem(props: {
  inset?: boolean | undefined
  variant?: "default" | "destructive" | undefined
  /** Whether choosing it closes the menu, as DropdownMenu's item. */
  closeOnSelect?: boolean | undefined
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <DropdownMenuItem
      data-slot="menubar-item"
      {...rest}
      class={props.class}
      sx={[menubar.item, menubar.inset, props.sx]}
    >
      {props.children}
    </DropdownMenuItem>
  )
}

/** A row of its own, not DropdownMenu's: its check sits at the start. */
function MenubarCheckboxItem(props: {
  defaultChecked?: boolean | undefined
  inset?: boolean | undefined
  /** Controlled with `onCheckedChange`, or `defaultChecked` for an item that keeps its own, as Base UI's. */
  checked?: boolean | null | undefined
  /** As DropdownMenu's, a details object: `{ checked }`. */
  onCheckedChange?: ((details: { checked: boolean }) => void) | undefined
  /** It stays open when chosen, as Base UI's does, unless `closeOnSelect`. */
  closeOnSelect?: boolean | undefined
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "defaultChecked",
    "inset",
    "checked",
    "onCheckedChange",
    "closeOnSelect",
    "asChild",
    "class",
    "sx",
    "children"
  )
  // The item's own state while the caller keeps none (`checked` is `null` then: a boolean would
  // read an absent one as `false`).
  const [own, setOwn] = createSignal(
    untrack(() => props.defaultChecked ?? false)
  )
  return (
    <Menu.CheckboxItem
      data-slot="menubar-checkbox-item"
      closeOnClick={props.closeOnSelect ?? false}
      checked={props.checked ?? own()}
      onCheckedChange={(next) => (
        setOwn(next),
        props.onCheckedChange?.({ checked: next })
      )}
      data-inset={props.inset || undefined}
      {...rest}
      {...styleProps(
        props.class,
        menuRowBase,
        menubar.checkableRow,
        menubar.checkboxRow,
        props.sx
      )}
      render={asRender(props.asChild)}
    >
      <span sx={menubar.indicator}>
        <Menu.CheckboxItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </Menu.CheckboxItemIndicator>
      </span>
      {props.children}
    </Menu.CheckboxItem>
  )
}

function MenubarRadioGroup<V extends string = string>(props: {
  value?: V | undefined
  defaultValue?: V | undefined
  /** As DropdownMenu's, a details object: `{ value }`. */
  onValueChange?: ((details: { value: V }) => void) | undefined
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "children")
  return (
    <DropdownMenuRadioGroup<V> data-slot="menubar-radio-group" {...rest}>
      {props.children}
    </DropdownMenuRadioGroup>
  )
}

/** A row of its own, not DropdownMenu's: its check sits at the start. */
function MenubarRadioItem(props: {
  value: string
  inset?: boolean | undefined
  /** It stays open when chosen, as Base UI's does, unless `closeOnSelect`. */
  closeOnSelect?: boolean | undefined
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "value",
    "inset",
    "closeOnSelect",
    "asChild",
    "class",
    "sx",
    "children"
  )
  return (
    <Menu.RadioItem
      data-slot="menubar-radio-item"
      closeOnClick={props.closeOnSelect ?? false}
      value={props.value}
      data-inset={props.inset || undefined}
      {...rest}
      {...styleProps(props.class, menuRowBase, menubar.checkableRow, props.sx)}
      render={asRender(props.asChild)}
    >
      <span sx={menubar.indicator}>
        <Menu.RadioItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </Menu.RadioItemIndicator>
      </span>
      {props.children}
    </Menu.RadioItem>
  )
}

function MenubarLabel(props: {
  inset?: boolean | undefined
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  // The group's label: inside its group, as Base UI's label must be.
  return (
    <DropdownMenuLabel
      data-slot="menubar-label"
      {...rest}
      class={props.class}
      sx={[menubar.label, props.sx]}
    >
      {props.children}
    </DropdownMenuLabel>
  )
}

function MenubarSeparator(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx")
  return (
    <DropdownMenuSeparator
      data-slot="menubar-separator"
      {...rest}
      class={props.class}
      sx={[menubar.separator, props.sx]}
    />
  )
}

function MenubarShortcut(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "children")
  return (
    <DropdownMenuShortcut data-slot="menubar-shortcut" {...rest}>
      {props.children}
    </DropdownMenuShortcut>
  )
}

/** A submenu, DropdownMenu's and taking its props. It renders no element. */
function MenubarSub(props: {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((details: { open: boolean }) => void) | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "children")
  return <DropdownMenuSub {...rest}>{props.children}</DropdownMenuSub>
}

function MenubarSubTrigger(props: {
  inset?: boolean | undefined
  asChild?: AsChild<"div"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <DropdownMenuSubTrigger
      data-slot="menubar-sub-trigger"
      {...rest}
      class={props.class}
      sx={[menubar.inset, props.sx]}
    >
      {props.children}
    </DropdownMenuSubTrigger>
  )
}

/** DropdownMenu's submenu, whose placement (`side`, `align` and their offsets) is the bar's too. */
function MenubarSubContent(props: {
  side?: Side | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <DropdownMenuSubContent
      data-slot="menubar-sub-content"
      {...rest}
      class={props.class}
      sx={[menubar.subContent, props.sx]}
    >
      {props.children}
    </DropdownMenuSubContent>
  )
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
