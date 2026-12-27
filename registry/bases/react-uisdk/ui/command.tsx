"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { props as styleProps } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import { useLabels } from "../../../lib/labels-provider"
import type { Sx } from "../../../lib/sx"
import { command } from "../../../styles/command.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./dialog"
import { InputGroup, InputGroupAddon } from "./input-group"

function Command({
  sx,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <CommandPrimitive
      data-slot="command"
      {...props}
      {...styleProps(command.root, sx)}
    />
  )
}

function CommandDialog({
  title,
  description,
  children,
  sx,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string | undefined
  description?: string | undefined
  sx?: Sx | undefined
  showCloseButton?: boolean | undefined
  children: React.ReactNode
}) {
  const labels = useLabels("command")
  return (
    <Dialog {...props}>
      <DialogHeader sx={visuallyHidden}>
        <DialogTitle>{title ?? labels.title}</DialogTitle>
        <DialogDescription>
          {description ?? labels.description}
        </DialogDescription>
      </DialogHeader>
      <DialogContent
        sx={[command.dialog, sx]}
        showCloseButton={showCloseButton}
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}

/**
 * The command's input alone, with no group or icon around it: a search box of the caller's own,
 * inside `Command`. The arrows move the highlight and Enter chooses from it, and it is the
 * command's combobox.
 */
function CommandField({
  sx,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.Input>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <CommandPrimitive.Input
      data-slot="command-input"
      {...props}
      {...styleProps(command.input, sx)}
    />
  )
}

function CommandInput({
  sx,
  ...props
}: React.ComponentProps<typeof CommandField>) {
  return (
    <div data-slot="command-input-wrapper" sx={command.inputWrapper}>
      <InputGroup sx={command.inputGroup}>
        <CommandField {...props} sx={sx} />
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
    </div>
  )
}

function CommandList({
  label,
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof CommandPrimitive.List>,
  "className" | "label"
> & {
  /** The list's accessible name. */
  label?: string | undefined
  sx?: Sx | undefined
}) {
  const labels = useLabels("command")
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      label={label ?? labels.list}
      {...props}
      {...styleProps(command.list, sx)}
    />
  )
}

function CommandEmpty({
  sx,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.Empty>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      {...props}
      {...styleProps(command.empty, sx)}
    />
  )
}

function CommandGroup({
  sx,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.Group>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      {...props}
      {...styleProps(command.group, sx)}
    />
  )
}

function CommandSeparator({
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof CommandPrimitive.Separator>,
  "className"
> & { sx?: Sx | undefined }) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      {...props}
      {...styleProps(command.separator, sx)}
    />
  )
}

function CommandItem({
  sx,
  children,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.Item>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      {...props}
      {...styleProps(command.item, sx)}
    >
      {children}
      <IconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        {...styleProps(command.itemIndicator)}
      />
    </CommandPrimitive.Item>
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
