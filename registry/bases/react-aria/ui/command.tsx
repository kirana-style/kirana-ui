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
import { useLabels } from "../../../lib/labels-provider"
import type { Sx } from "../../../lib/sx"
import { command } from "../../../styles/command.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "./dialog"
import { InputGroup, InputGroupAddon } from "./input-group"

function Command({
  shouldFilter = true,
  filter,
  sx,
  dir,
  style,
  ...props
}: Omit<AutocompleteProps, "className" | "style"> & {
  /** Whether what is typed filters the items; with `false`, the caller draws the ones it wants. */
  shouldFilter?: boolean | undefined
  sx?: Sx | undefined
  dir?: React.HTMLAttributes<HTMLDivElement>["dir"] | undefined
  style?: React.CSSProperties | undefined
}) {
  const { contains } = useFilter({ sensitivity: "base" })
  const own = shouldFilter ? filter || contains : undefined
  return (
    <div data-slot="command" dir={dir} style={style} sx={[command.root, sx]}>
      <Autocomplete {...props} {...(own === undefined ? {} : { filter: own })}>
        {props.children}
      </Autocomplete>
    </div>
  )
}

function CommandDialog({
  title,
  description,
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
  const labels = useLabels("command")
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
        <DialogTitle>{title ?? labels.title}</DialogTitle>
        <DialogDescription>
          {description ?? labels.description}
        </DialogDescription>
      </DialogHeader>
      {children}
    </Dialog>
  )
}

/**
 * The input itself: React Aria's, which takes the command's keys and its combobox's attributes from
 * the search field around it.
 */
function CommandFieldInput({
  sx,
  ...props
}: Omit<InputProps, "className" | "style"> & { sx?: Sx | undefined }) {
  return (
    <Input
      {...props}
      data-slot="command-input"
      {...styleProps(command.input, sx)}
    />
  )
}

/**
 * The command's input alone, with no group or icon around it: a search box of the caller's own,
 * inside `Command`. `value` and `onValueChange` hold its text; the arrows move the highlight and
 * Enter chooses from it, and it names the list it controls and the row highlighted. The search
 * field around it draws no box.
 */
function CommandField({
  value,
  onValueChange,
  sx,
  ...props
}: Omit<InputProps, "className" | "style" | "value"> & {
  value?: string | undefined
  onValueChange?: ((search: string) => void) | undefined
  sx?: Sx | undefined
}) {
  const labels = useLabels("command")
  return (
    <SearchField
      aria-label={props.placeholder || labels.search}
      {...(value === undefined ? {} : { value })}
      {...(onValueChange === undefined ? {} : { onChange: onValueChange })}
      {...styleProps(command.fieldAria)}
    >
      <CommandFieldInput {...props} sx={sx} />
    </SearchField>
  )
}

function CommandInput({
  sx,
  ...props
}: Omit<InputProps, "className" | "style"> & { sx?: Sx | undefined }) {
  const labels = useLabels("command")
  return (
    <SearchField
      autoFocus
      aria-label={props.placeholder || labels.search}
      data-slot="command-input-wrapper"
      {...styleProps(command.inputWrapper)}
    >
      <InputGroup sx={command.inputGroup}>
        <CommandFieldInput {...props} sx={sx} />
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
  CommandField,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
