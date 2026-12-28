"use client"

import * as React from "react"
import * as MenuPrimitive from "@ui-sdk/react/menu"
import { props as styleProps } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import type { Sx } from "../../../lib/sx"
import { popupContainer, slotRender, slotOf } from "../../../lib/uisdk-slot"
import type { BaseSide } from "../../../lib/uisdk-slot"
import { contextMenu } from "../../../styles/context-menu.styles"
import {
  menuCheckableRowPadding,
  menuLabel,
  menuLabelWeight,
  menuPositioner,
  menuRowBase,
  menuRowDestructive,
  menuRowPadding,
  menuSeparator,
  menuShortcut,
  menuSurface,
} from "../../../styles/menu.styles"
import { popupMotion } from "../../../styles/overlay.styles"

function ContextMenu({
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Menu>) {
  return (
    <MenuPrimitive.Menu
      data-slot="context-menu"
      container={popupContainer()}
      {...props}
    />
  )
}

/** Base UI's portal, which ui-sdk's content does itself: its children as they are. */
function ContextMenuPortal({
  children,
}: {
  children?: React.ReactNode | undefined
}) {
  return <>{children}</>
}

function ContextMenuTrigger({
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuContextTrigger>,
  "className"
> & { sx?: Sx | undefined }) {
  return (
    <MenuPrimitive.MenuContextTrigger
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-trigger"),
        "div",
        props.render
      )}
      {...styleProps(contextMenu.trigger, sx)}
    />
  )
}

function ContextMenuContent({
  align = "start",
  alignOffset = 4,
  side = "right",
  sideOffset = 0,
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuContent>,
  "className" | "side"
> &
  Pick<
    React.ComponentProps<typeof MenuPrimitive.MenuContent>,
    "align" | "alignOffset" | "sideOffset"
  > & { sx?: Sx | undefined; side?: BaseSide | undefined }) {
  return (
    <MenuPrimitive.MenuContent
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-content"),
        "div",
        props.render
      )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...styleProps(
        menuPositioner,
        popupMotion,
        menuSurface,
        contextMenu.content,
        sx
      )}
    />
  )
}

function ContextMenuGroup({
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuGroup>) {
  return (
    <MenuPrimitive.MenuGroup
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-group"),
        "div",
        props.render
      )}
    />
  )
}

function ContextMenuLabel({
  sx,
  inset,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuGroupLabel>,
  "className"
> & {
  inset?: boolean | undefined
  sx?: Sx | undefined
}) {
  return (
    <MenuPrimitive.MenuGroupLabel
      data-inset={inset}
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-label"),
        "div",
        props.render
      )}
      {...styleProps(menuLabel, menuLabelWeight, sx)}
    />
  )
}

function ContextMenuItem({
  sx,
  inset,
  variant = "default",
  closeOnClick,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuItem>, "className"> & {
  inset?: boolean | undefined
  variant?: "default" | "destructive" | undefined
  sx?: Sx | undefined
} & {
  /** Base UI's name for ui-sdk's `closeOnSelect`. */
  closeOnClick?: boolean | undefined
}) {
  return (
    <MenuPrimitive.MenuItem
      {...(closeOnClick === undefined ? {} : { closeOnSelect: closeOnClick })}
      data-inset={inset}
      data-variant={variant}
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-item"),
        "div",
        props.render
      )}
      {...styleProps(
        menuRowBase,
        menuRowPadding,
        variant === "destructive" && menuRowDestructive,
        sx
      )}
    />
  )
}

function ContextMenuSub({
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSub>) {
  return <MenuPrimitive.MenuSub data-slot="context-menu-sub" {...props} />
}

function ContextMenuSubTrigger({
  sx,
  inset,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuSubTrigger>,
  "className" | "children"
> & { children?: React.ReactNode | undefined } & {
  inset?: boolean | undefined
  sx?: Sx | undefined
}) {
  return (
    <MenuPrimitive.MenuSubTrigger
      data-inset={inset}
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-sub-trigger"),
        "div",
        props.render
      )}
      {...styleProps(menuRowBase, menuRowPadding, contextMenu.subTrigger, sx)}
    >
      {children}
      <IconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        {...styleProps(contextMenu.subTriggerIcon)}
      />
    </MenuPrimitive.MenuSubTrigger>
  )
}

/** A submenu's list: ui-sdk's own part for it, with the menu's styles and the submenu's. */
function ContextMenuSubContent({
  alignOffset = 4,
  side = "right",
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuSubContent>,
  "className" | "side"
> & { sx?: Sx | undefined; side?: BaseSide | undefined }) {
  return (
    <MenuPrimitive.MenuSubContent
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-sub-content"),
        "div",
        props.render
      )}
      alignOffset={alignOffset}
      side={side}
      {...styleProps(
        menuPositioner,
        popupMotion,
        menuSurface,
        contextMenu.content,
        contextMenu.subContent,
        sx
      )}
    />
  )
}

function ContextMenuCheckboxItem({
  sx,
  children,
  inset,
  closeOnClick,
  value,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>,
  "className" | "children" | "value"
> & { children?: React.ReactNode | undefined; value?: string | undefined } & {
  inset?: boolean | undefined
  sx?: Sx | undefined
} & {
  /** Base UI's name for ui-sdk's `closeOnSelect`. */
  closeOnClick?: boolean | undefined
}) {
  // Base UI\'s item needs no value; ui-sdk\'s names it within the menu.
  const id = React.useId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      {...(closeOnClick === undefined ? {} : { closeOnSelect: closeOnClick })}
      data-inset={inset}
      value={value ?? id}
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-checkbox-item"),
        "div",
        props.render
      )}
      {...styleProps(
        menuRowBase,
        menuCheckableRowPadding,
        contextMenu.checkableRow,
        sx
      )}
    >
      <span sx={contextMenu.indicator}>
        <MenuPrimitive.MenuItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {children}
    </MenuPrimitive.MenuCheckboxItem>
  )
}

function ContextMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuRadioGroup>) {
  return (
    <MenuPrimitive.MenuRadioGroup
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-radio-group"),
        "div",
        props.render
      )}
    />
  )
}

function ContextMenuRadioItem({
  sx,
  children,
  inset,
  closeOnClick,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuRadioItem>,
  "className" | "children"
> & { children?: React.ReactNode | undefined } & {
  inset?: boolean | undefined
  sx?: Sx | undefined
} & {
  /** Base UI's name for ui-sdk's `closeOnSelect`. */
  closeOnClick?: boolean | undefined
}) {
  return (
    <MenuPrimitive.MenuRadioItem
      {...(closeOnClick === undefined ? {} : { closeOnSelect: closeOnClick })}
      data-inset={inset}
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-radio-item"),
        "div",
        props.render
      )}
      {...styleProps(
        menuRowBase,
        menuCheckableRowPadding,
        contextMenu.checkableRow,
        sx
      )}
    >
      <span sx={contextMenu.indicator}>
        <MenuPrimitive.MenuItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {children}
    </MenuPrimitive.MenuRadioItem>
  )
}

function ContextMenuSeparator({
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuSeparator>,
  "className"
> & { sx?: Sx | undefined }) {
  return (
    <MenuPrimitive.MenuSeparator
      {...props}
      render={slotRender(
        slotOf(props, "context-menu-separator"),
        "div",
        props.render
      )}
      {...styleProps(menuSeparator, sx)}
    />
  )
}

function ContextMenuShortcut({
  sx,
  ...props
}: Omit<React.ComponentProps<"span">, "className"> & { sx?: Sx | undefined }) {
  return (
    <span
      data-slot="context-menu-shortcut"
      {...props}
      sx={[menuShortcut, sx]}
    />
  )
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
