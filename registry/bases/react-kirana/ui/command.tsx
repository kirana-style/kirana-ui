"use client"

import * as React from "react"

import { Command as CommandPrimitive } from "@kirana-ui/react/command"
import { props as styleProps } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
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

type Props<P> = Omit<P, "className"> & { sx?: Sx }

/**
 * What a Command hands its parts: where each item's `onSelect` is heard, by the value the menu is
 * told, and the input's own text and change, which the root holds.
 */
type CommandContextValue = {
  register: (id: string, select: () => void) => () => void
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
  onSelect,
  sx,
  ...props
}: Props<Omit<React.ComponentProps<typeof CommandPrimitive.Root>, "filter">> & {
  /** Whether what is typed filters the items; with `false`, the caller draws the ones it wants. */
  shouldFilter?: boolean
  /** Ranks an item for what was typed: it is shown when the rank is above 0. */
  filter?: (value: string, search: string, keywords?: string[]) => number
  /** The menu's accessible name. */
  label?: string
}) {
  const selects = React.useRef(new Map<string, () => void>())
  const inputChange = React.useRef<((search: string) => void) | undefined>(
    undefined
  )
  const [ownInputValue, setInputValue] = React.useState<string>()
  const context = React.useMemo<CommandContextValue>(
    () => ({
      register(id, select) {
        selects.current.set(id, select)
        return () => {
          selects.current.delete(id)
        }
      },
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
        onSelect={(value, details) => {
          selects.current.get(value)?.()
          onSelect?.(value, details)
        }}
        {...props}
        {...styleProps(command.root, sx)}
      />
    </CommandContext.Provider>
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  sx,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  sx?: Sx
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogHeader sx={visuallyHidden}>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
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

/** The search field; `value` and `onValueChange` hold its text, which the menu filters by. */
function CommandInput({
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
  value?: string
  onValueChange?: (search: string) => void
}) {
  const context = React.useContext(CommandContext)
  React.useLayoutEffect(() => {
    context?.setInputValue(value)
  }, [context, value])
  React.useLayoutEffect(() => {
    context?.setInputChange(onValueChange)
  })
  return (
    <div data-slot="command-input-wrapper" sx={command.inputWrapper}>
      <InputGroup sx={command.inputGroup}>
        <CommandPrimitive.Input
          data-slot="command-input"
          cmdk-input=""
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          {...props}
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
    </div>
  )
}

function CommandList({
  label = "Suggestions",
  sx,
  children,
  ...props
}: Props<React.ComponentProps<typeof CommandPrimitive.List>> & {
  /** The list's accessible name. */
  label?: string
}) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      cmdk-list=""
      aria-label={label}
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
  heading?: React.ReactNode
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
  ref,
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
  value?: string
  /** Heard when it is chosen: pressed, or Enter while it is highlighted. */
  onSelect?: (value: string) => void
}) {
  const context = React.useContext(CommandContext)
  // The menu is told this id, so a chosen item is found whatever its text.
  const id = React.useId()
  const element = React.useRef<HTMLDivElement | null>(null)
  const latest = React.useRef({ value, onSelect })
  React.useLayoutEffect(() => {
    latest.current = { value, onSelect }
  })
  React.useEffect(
    () =>
      context?.register(id, () => {
        const own = latest.current
        own.onSelect?.(own.value ?? element.current?.textContent?.trim() ?? "")
      }),
    [context, id]
  )
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      element.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )
  return (
    <CommandPrimitive.Item
      ref={setRef}
      data-slot="command-item"
      cmdk-item=""
      value={id}
      label={value}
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
}: Omit<React.ComponentProps<"span">, "className"> & { sx?: Sx }) {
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
