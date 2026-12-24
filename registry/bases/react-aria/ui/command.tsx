"use client"

import * as React from "react"
import { props as styleProps } from "@kirana-style/core"
import {
  Autocomplete,
  Collection,
  composeRenderProps,
  Header,
  Input,
  Menu,
  MenuItem,
  MenuSection,
  SearchField,
  Separator,
  useFilter,
} from "react-aria-components"
import type {
  AutocompleteProps,
  InputProps,
  MenuItemProps,
  MenuProps,
  MenuSectionProps,
  SeparatorProps,
} from "react-aria-components"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import type { Sx } from "../../../lib/sx"
import { command } from "../../../styles/command.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "./dialog"
import { InputGroup, InputGroupAddon } from "./input-group"

function Command({
  sx,
  dir,
  style,
  ...props
}: Omit<AutocompleteProps, "className" | "style"> & {
  sx?: Sx | undefined
  dir?: React.HTMLAttributes<HTMLDivElement>["dir"] | undefined
  style?: React.CSSProperties | undefined
}) {
  const { contains } = useFilter({ sensitivity: "base" })
  return (
    <div data-slot="command" dir={dir} style={style} sx={[command.root, sx]}>
      <Autocomplete {...props} filter={props.filter || contains}>
        {props.children}
      </Autocomplete>
    </div>
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  open,
  onOpenChange,
  sx,
  showCloseButton = false,
  ...props
}: Omit<
  React.ComponentProps<typeof Dialog>,
  "children" | "sx" | "isOpen" | "onOpenChange"
> & {
  title?: string | undefined
  description?: string | undefined
  open?: boolean | undefined
  onOpenChange?: ((isOpen: boolean) => void) | undefined
  sx?: Sx | undefined
  showCloseButton?: boolean | undefined
  children: React.ReactNode
}) {
  return (
    <Dialog
      {...(open === undefined ? {} : { isOpen: open })}
      {...(onOpenChange === undefined ? {} : { onOpenChange })}
      sx={[command.dialog, sx]}
      showCloseButton={showCloseButton}
      isDismissable
      {...props}
    >
      <DialogHeader sx={visuallyHidden}>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children}
    </Dialog>
  )
}

function CommandInput({
  sx,
  ...props
}: Omit<InputProps, "className" | "style"> & { sx?: Sx | undefined }) {
  return (
    <SearchField
      autoFocus
      aria-label={props.placeholder || "Search"}
      data-slot="command-input-wrapper"
      {...styleProps(command.inputWrapper)}
    >
      <InputGroup sx={command.inputGroup}>
        <Input
          {...props}
          data-slot="command-input"
          {...styleProps(command.input, sx)}
        />
        <InputGroupAddon>
          <IconPlaceholder
            lucide="SearchIcon"
            tabler="IconSearch"
            hugeicons="SearchIcon"
            phosphor="MagnifyingGlassIcon"
            remixicon="RiSearchLine"
            {...styleProps(command.inputIcon)}
          />
        </InputGroupAddon>
      </InputGroup>
    </SearchField>
  )
}

function CommandList<T extends object>({
  sx,
  ...props
}: Omit<MenuProps<T>, "className" | "style"> & { sx?: Sx | undefined }) {
  return (
    <Menu
      {...props}
      data-slot="command-list"
      {...styleProps(command.list, sx)}
    />
  )
}

function CommandEmpty({
  sx,
  ...props
}: Omit<React.ComponentProps<"div">, "className"> & { sx?: Sx | undefined }) {
  return <div data-slot="command-empty" {...props} sx={[command.empty, sx]} />
}

function CommandGroup<T extends object>({
  sx,
  children,
  items,
  heading,
  ...props
}: Omit<MenuSectionProps<T>, "className" | "style"> & {
  heading?: string | undefined
  sx?: Sx | undefined
}) {
  return (
    <MenuSection
      data-slot="command-group"
      {...props}
      {...styleProps(command.group, sx)}
    >
      {heading && <Header cmdk-group-heading="">{heading}</Header>}
      <Collection {...(items === undefined ? {} : { items })}>
        {children}
      </Collection>
    </MenuSection>
  )
}

function CommandSeparator({
  sx,
  ...props
}: Omit<SeparatorProps, "className" | "style"> & { sx?: Sx | undefined }) {
  return (
    <Separator
      data-slot="command-separator"
      {...props}
      {...styleProps(command.separator, sx)}
    />
  )
}

function CommandItem<T extends object>({
  sx,
  children,
  textValue,
  ...props
}: Omit<MenuItemProps<T>, "className" | "style"> & { sx?: Sx | undefined }) {
  const text =
    textValue || (typeof children === "string" ? children : undefined)
  return (
    <MenuItem
      {...props}
      data-slot="command-item"
      {...styleProps(command.item, sx)}
      {...(text === undefined ? {} : { textValue: text })}
    >
      {composeRenderProps(children, (content) => (
        <>
          {content}
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
            {...styleProps(command.itemIndicator)}
          />
        </>
      ))}
    </MenuItem>
  )
}

function CommandShortcut({
  sx,
  ...props
}: Omit<React.ComponentProps<"span">, "className"> & { sx?: Sx | undefined }) {
  return (
    <span data-slot="command-shortcut" {...props} sx={[command.shortcut, sx]} />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
