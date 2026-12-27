import { Command as CommandPrimitive } from "@kirana-ui/solid/command"
import { props as styleProps } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import {
  Show,
  createContext,
  createSignal,
  omit,
  onSettled,
  useContext,
} from "solid-js"
import type { JSX } from "@solidjs/web"

import { useLabels } from "../../../lib/solid2/labels-provider"
import { command } from "../../../styles/command.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./dialog"
import { IconPlaceholder } from "./icon-placeholder"
import { InputGroup, InputGroupAddon } from "./input-group"

/** What a Command hands its items: where each one's `onSelect` is heard, by its value. */
type CommandContextValue = {
  register: (value: () => string, select: () => void) => () => void
}

const CommandContext = createContext<CommandContextValue>()

/**
 * cmdk's command menu on Kirana Primitives': the items come from the markup, what is typed filters them by
 * their text and keywords, groups with no match leave, and choosing an item calls its `onSelect`,
 * heard through the root. The rows keep cmdk's attributes (`cmdk-item` …), which the command's
 * styles read.
 */
function Command(props: {
  shouldFilter?: boolean | undefined
  dir?: "ltr" | "rtl" | undefined
  /** Heard when an item is chosen, after the item's own `onSelect`. */
  onSelect?: ((value: string) => void) | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "shouldFilter",
    "dir",
    "onSelect",
    "class",
    "sx",
    "children"
  )
  const selects = new Set<{ value: () => string; select: () => void }>()
  const context: CommandContextValue = {
    register(value, select) {
      const entry = { value, select }
      selects.add(entry)
      return () => selects.delete(entry)
    },
  }
  const chosen = (value: string) => {
    for (const entry of selects) if (entry.value() === value) entry.select()
  }
  return (
    <CommandContext value={context}>
      <CommandPrimitive.Root
        data-slot="command"
        {...{ "cmdk-root": "" }}
        dir={props.dir}
        filter={props.shouldFilter === false ? null : undefined}
        onSelect={(value) => {
          chosen(value)
          props.onSelect?.(value)
        }}
        {...rest}
        {...styleProps(props.class, command.root, props.sx)}
      >
        {props.children}
      </CommandPrimitive.Root>
    </CommandContext>
  )
}

function CommandDialog(props: {
  title?: string | undefined
  description?: string | undefined
  showCloseButton?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "title",
    "description",
    "showCloseButton",
    "class",
    "sx",
    "children"
  )
  const labels = useLabels("command")
  return (
    <Dialog {...rest}>
      <DialogHeader sx={visuallyHidden}>
        <DialogTitle>{props.title ?? labels().title}</DialogTitle>
        <DialogDescription>
          {props.description ?? labels().description}
        </DialogDescription>
      </DialogHeader>
      <DialogContent
        class={props.class}
        sx={[command.dialog, props.sx]}
        showCloseButton={props.showCloseButton ?? false}
      >
        {props.children}
      </DialogContent>
    </Dialog>
  )
}

function CommandEmpty(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      {...{ "cmdk-empty": "" }}
      {...rest}
      {...styleProps(props.class, command.empty, props.sx)}
    >
      {props.children}
    </CommandPrimitive.Empty>
  )
}

/** Hidden while none of its items is shown, as cmdk's. */
function CommandGroup(props: {
  heading?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "heading", "class", "sx", "children")
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      {...{ "cmdk-group": "" }}
      {...rest}
      {...styleProps(props.class, command.group, props.sx)}
    >
      <Show when={props.heading}>
        <CommandPrimitive.GroupHeading {...{ "cmdk-group-heading": "" }}>
          {props.heading}
        </CommandPrimitive.GroupHeading>
      </Show>
      <div {...{ "cmdk-group-items": "" }}>{props.children}</div>
    </CommandPrimitive.Group>
  )
}

/**
 * The command's input alone, with no group or icon around it: a search box of the caller's own,
 * inside `Command`. Its `onInput` hears what is typed; the arrows move the highlight and Enter
 * chooses from it, and it is the command's combobox.
 */
function CommandField(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx")
  return (
    <CommandPrimitive.Input
      data-slot="command-input"
      {...{ "cmdk-input": "" }}
      autocomplete="off"
      autocorrect="off"
      spellcheck={false}
      {...rest}
      {...styleProps(props.class, command.input, props.sx)}
    />
  )
}

function CommandInput(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx")
  return (
    <div data-slot="command-input-wrapper" sx={command.inputWrapper}>
      <InputGroup sx={command.inputGroup}>
        <CommandField {...rest} class={props.class} sx={props.sx} />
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

function CommandItem(props: {
  /** What it is matched by and known as; its text, as cmdk's, when not given. */
  value?: string | undefined
  keywords?: string[] | undefined
  disabled?: boolean | undefined
  onSelect?: ((value: string) => void) | undefined
  /** Given the item's element, as the item itself is. */
  ref?: ((element: HTMLDivElement) => void) | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "value",
    "keywords",
    "disabled",
    "onSelect",
    "ref",
    "class",
    "sx",
    "children"
  )
  const context = useContext(CommandContext)
  const [element, setElement] = createSignal<HTMLDivElement>()
  // Its text, read once it is in the page, for an item given no `value`.
  const [text, setText] = createSignal("")
  const own = () => props.value ?? text()
  onSettled(() => {
    setText(element()?.textContent?.trim() ?? "")
    return context.register(own, () => props.onSelect?.(own()))
  })
  return (
    <CommandPrimitive.Item
      ref={(node: HTMLDivElement) => {
        setElement(node)
        props.ref?.(node)
      }}
      data-slot="command-item"
      {...{ "cmdk-item": "" }}
      value={own()}
      keywords={props.keywords ?? []}
      disabled={props.disabled ?? false}
      {...rest}
      {...styleProps(props.class, command.item, props.sx)}
    >
      {props.children}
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

function CommandList(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  const labels = useLabels("command")
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      {...{ "cmdk-list": "" }}
      aria-label={labels().list}
      {...rest}
      {...styleProps(props.class, command.list, props.sx)}
    >
      <div {...{ "cmdk-list-sizer": "" }}>{props.children}</div>
    </CommandPrimitive.List>
  )
}

/** Hidden while something is typed, as cmdk's. */
function CommandSeparator(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx")
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      {...{ "cmdk-separator": "" }}
      {...rest}
      {...styleProps(props.class, command.separator, props.sx)}
    />
  )
}

function CommandShortcut(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <span
      data-slot="command-shortcut"
      {...rest}
      {...styleProps(props.class, command.shortcut, props.sx)}
    >
      {props.children}
    </span>
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandField,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
