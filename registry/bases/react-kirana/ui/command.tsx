"use client"

import * as React from "react"

import { Command as CommandPrimitive } from "@kirana-ui/react/command"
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

type Props<P> = Omit<P, "className"> & { sx?: Sx | undefined }

/** What a Command hands its input: the input's own text and change, which the root holds. */
type CommandContextValue = {
  setInputValue: (value: string | undefined) => void
  setInputChange: (change: ((search: string) => void) | undefined) => void
}

const CommandContext = React.createContext<CommandContextValue | null>(null)

/**
 * A command menu: the items come from the markup, what is typed filters them by their text and
 * keywords, groups with no match leave, and choosing an item calls its `onSelect`. The rows keep
 * the attributes the command's styles read (`cmdk-item` …).
 */
function Command({
  shouldFilter = true,
  filter,
  label,
  inputValue,
  onInputValueChange,
  sx,
  ...props
}: Props<Omit<React.ComponentProps<typeof CommandPrimitive.Root>, "filter">> & {
  /** Whether what is typed filters the items; with `false`, the caller draws the ones it wants. */
  shouldFilter?: boolean | undefined
  /** Ranks an item for what was typed: it is shown when the rank is above 0. */
  filter?:
    | ((value: string, search: string, keywords?: string[]) => number)
    | undefined
  /** The menu's accessible name. */
  label?: string | undefined
}) {
  const inputChange = React.useRef<((search: string) => void) | undefined>(
    undefined
  )
  const [ownInputValue, setInputValue] = React.useState<string>()
  const context = React.useMemo<CommandContextValue>(
    () => ({
      setInputValue,
      setInputChange(change) {
        inputChange.current = change
      },
    }),
    []
  )
  return (
    <CommandContext.Provider value={context}>
      <CommandPrimitive.Root
        data-slot="command"
        cmdk-root=""
        aria-label={label}
        filter={
          !shouldFilter
            ? null
            : filter
              ? (text, query, keywords) =>
                  filter(text, query, [...keywords]) > 0
              : undefined
        }
        inputValue={ownInputValue ?? inputValue}
        onInputValueChange={(value, details) => {
          onInputValueChange?.(value, details)
          inputChange.current?.(value)
        }}
        {...props}
        {...styleProps(command.root, sx)}
      />
    </CommandContext.Provider>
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
 * inside `Command`. `value` and `onValueChange` hold its text, which the menu filters by; the
 * arrows move the highlight and Enter chooses from it, and it is the command's combobox.
 */
function CommandField({
  value,
  onValueChange,
  sx,
  ...props
}: Props<
  Omit<
    React.ComponentProps<typeof CommandPrimitive.Input>,
    "value" | "onChange" | "type"
  >
> & {
  value?: string | undefined
  onValueChange?: ((search: string) => void) | undefined
}) {
  const context = React.useContext(CommandContext)
  React.useLayoutEffect(() => {
    context?.setInputValue(value)
  }, [context, value])
  React.useLayoutEffect(() => {
    context?.setInputChange(onValueChange)
  })
  return (
    <CommandPrimitive.Input
      data-slot="command-input"
      cmdk-input=""
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      {...props}
      {...styleProps(command.input, sx)}
    />
  )
}

/** The search field, in its group with a search icon; `value` and `onValueChange` hold its text. */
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
  children,
  ...props
}: Props<React.ComponentProps<typeof CommandPrimitive.List>> & {
  /** The list's accessible name. */
  label?: string | undefined
}) {
  const labels = useLabels("command")
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      cmdk-list=""
      aria-label={label ?? labels.list}
      {...props}
      {...styleProps(command.list, sx)}
    >
      <div cmdk-list-sizer="">{children}</div>
    </CommandPrimitive.List>
  )
}

function CommandEmpty({
  sx,
  ...props
}: Props<React.ComponentProps<typeof CommandPrimitive.Empty>>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      cmdk-empty=""
      {...props}
      {...styleProps(command.empty, sx)}
    />
  )
}

/** Items under a heading; hidden while none of them is shown. */
function CommandGroup({
  heading,
  sx,
  children,
  ...props
}: Props<React.ComponentProps<typeof CommandPrimitive.Group>> & {
  heading?: React.ReactNode | undefined
}) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      cmdk-group=""
      {...props}
      {...styleProps(command.group, sx)}
    >
      {heading ? (
        <CommandPrimitive.GroupHeading cmdk-group-heading="">
          {heading}
        </CommandPrimitive.GroupHeading>
      ) : null}
      <div cmdk-group-items="">{children}</div>
    </CommandPrimitive.Group>
  )
}

/** A line between groups; hidden while something is typed, unless `alwaysRender`. */
function CommandSeparator({
  sx,
  ...props
}: Props<React.ComponentProps<typeof CommandPrimitive.Separator>>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      cmdk-separator=""
      {...props}
      {...styleProps(command.separator, sx)}
    />
  )
}

function CommandItem({
  value,
  onSelect,
  sx,
  children,
  ...props
}: Props<
  Omit<
    React.ComponentProps<typeof CommandPrimitive.Item>,
    "value" | "label" | "onSelect"
  >
> & {
  /** What it is filtered by and what `onSelect` is told; its text when left out. */
  value?: string | undefined
  /** Heard when it is chosen: pressed, or Enter while it is highlighted. */
  onSelect?: ((value: string) => void) | undefined
}) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      cmdk-item=""
      value={value}
      label={value}
      onSelect={onSelect ? (chosen) => onSelect(chosen) : undefined}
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
