import {
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  mergeProps,
  onCleanup,
  onMount,
  splitProps,
  useContext,
} from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  MenuCheckboxItem,
  MenuItemIndicator,
  MenuRadioItem,
} from "@ark-ui/solid"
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
import type { JSX } from "solid-js"
import type { Sx } from "@kirana-style/core"
import type {
  MenuCheckboxItemProps,
  MenuItemGroupLabelProps,
  MenuItemGroupProps,
  MenuItemProps,
  MenuRadioItemGroupProps,
  MenuRadioItemProps,
  MenuTriggerItemProps,
  MenuTriggerProps,
} from "@ark-ui/solid"

// The bar of a menubar, the registry's own: Ark UI's menus have no bar to join, so this holds them
// in a row as Base UI's menubar does, over the DOM alone.

/** A popup's side, as Base UI names it: `inline-start` and `inline-end` follow the direction. */
type Side = "top" | "right" | "bottom" | "left" | "inline-start" | "inline-end"

/** What the bar knows of each of its menus: its trigger's id, and its open state. */
type MenubarMenuEntry = {
  readonly trigger: string
  readonly open: () => boolean
  readonly setOpen: (open: boolean) => void
}

const TRIGGER = '[data-slot="menubar-trigger"]'

/**
 * A row of menus: the triggers are one tab stop, the arrow keys moving between them (round the
 * ends unless `loopFocus` is off, Home and End to the ends). Once a menu is open, the pointer on
 * another trigger opens that one, and the left and right arrows in the open menu move to the menu
 * beside, but for the arrow that opens a submenu from its trigger.
 */
class MenubarBar {
  loopFocus = true
  #element: HTMLElement | undefined
  readonly #menus = new Map<string, MenubarMenuEntry>()
  /** The trigger with the tab stop, by its id. */
  #stop: string | undefined

  /** Adds a menu to the bar, and returns its removal. */
  add(menu: MenubarMenuEntry): () => void {
    this.#menus.set(menu.trigger, menu)
    // Its trigger is drawn once the menu's own markup is.
    queueMicrotask(() => this.#sync())
    return () => {
      this.#menus.delete(menu.trigger)
      if (this.#stop === menu.trigger) this.#stop = undefined
      queueMicrotask(() => this.#sync())
    }
  }

  /** Takes the keys and the pointer on `element`, the bar, and in its open menu; returns the release. */
  attach(element: HTMLElement): () => void {
    this.#element = element
    const document = element.ownerDocument
    element.addEventListener("keydown", this.#onTriggerKey)
    element.addEventListener("pointerover", this.#onPointer)
    element.addEventListener("focusin", this.#onFocus)
    // In capture, before the menu's own keys: it reads the left and right arrows as its own.
    document.addEventListener("keydown", this.#onMenuKey, true)
    this.#sync()
    return () => {
      element.removeEventListener("keydown", this.#onTriggerKey)
      element.removeEventListener("pointerover", this.#onPointer)
      element.removeEventListener("focusin", this.#onFocus)
      document.removeEventListener("keydown", this.#onMenuKey, true)
      this.#element = undefined
    }
  }

  /** Its triggers, in the page's order. */
  #triggers(): HTMLElement[] {
    if (!this.#element) return []
    return [...this.#element.querySelectorAll<HTMLElement>(TRIGGER)].filter(
      (trigger) => this.#menus.has(trigger.id)
    )
  }

  /** One trigger in the tab order: the last one focused, else the first. */
  #sync() {
    const triggers = this.#triggers()
    const stop =
      triggers.find((trigger) => trigger.id === this.#stop) ?? triggers[0]
    for (const trigger of triggers) trigger.tabIndex = trigger === stop ? 0 : -1
  }

  #rtl() {
    return (
      !!this.#element && getComputedStyle(this.#element).direction === "rtl"
    )
  }

  /** The trigger `by` along from `from`. */
  #step(from: HTMLElement, by: 1 | -1): HTMLElement | undefined {
    const triggers = this.#triggers()
    const index = triggers.indexOf(from)
    if (index < 0) return undefined
    const next = index + by
    if (this.loopFocus)
      return triggers[(next + triggers.length) % triggers.length]
    return triggers[next]
  }

  /** Opens the menu of `trigger`, closing the one that was open. */
  #switchTo(trigger: HTMLElement) {
    const menu = this.#menus.get(trigger.id)
    if (!menu) return
    for (const other of this.#menus.values())
      if (other !== menu && other.open()) other.setOpen(false)
    this.#stop = trigger.id
    this.#sync()
    menu.setOpen(true)
  }

  /** The trigger an event's target is, if it is one of the bar's. */
  #triggerOf(target: EventTarget | null): HTMLElement | undefined {
    const trigger =
      target instanceof Element ? target.closest<HTMLElement>(TRIGGER) : null
    return trigger && this.#menus.has(trigger.id) ? trigger : undefined
  }

  #onFocus = (event: FocusEvent) => {
    const trigger = this.#triggerOf(event.target)
    if (!trigger) return
    this.#stop = trigger.id
    this.#sync()
  }

  #onTriggerKey = (event: KeyboardEvent) => {
    const trigger = this.#triggerOf(event.target)
    if (!trigger || event.defaultPrevented) return
    const forward = this.#rtl() ? "ArrowLeft" : "ArrowRight"
    const back = this.#rtl() ? "ArrowRight" : "ArrowLeft"
    const triggers = this.#triggers()
    const to =
      event.key === forward
        ? this.#step(trigger, 1)
        : event.key === back
          ? this.#step(trigger, -1)
          : event.key === "Home"
            ? triggers[0]
            : event.key === "End"
              ? triggers.at(-1)
              : undefined
    if (!to) return
    event.preventDefault()
    this.#stop = to.id
    this.#sync()
    to.focus({ preventScroll: true })
  }

  #onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const trigger = this.#triggerOf(event.target)
    if (!trigger) return
    const open = [...this.#menus.values()].find((menu) => menu.open())
    if (!open || open.trigger === trigger.id) return
    trigger.focus({ preventScroll: true })
    this.#switchTo(trigger)
  }

  #onMenuKey = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    const target = event.target instanceof Element ? event.target : null
    const content = target?.closest<HTMLElement>('[role="menu"]')
    if (!content) return
    // One of the bar's menus, not a submenu (whose trigger is a row) or another bar's: found by the
    // trigger that names it, since Ark UI's Solid trigger writes `aria-controls="false"` while its
    // menu is mounted, where its Vue and Svelte triggers name the menu.
    const trigger = this.#triggers().find(
      (each) => each.id === content.getAttribute("aria-labelledby")
    )
    if (!trigger) return
    const forward = this.#rtl() ? "ArrowLeft" : "ArrowRight"
    if (
      event.key === forward &&
      content.querySelector('[data-highlighted][aria-haspopup="menu"]')
    )
      return
    const to = this.#step(trigger, event.key === forward ? 1 : -1)
    if (!to || to === trigger) return
    event.preventDefault()
    event.stopPropagation()
    this.#switchTo(to)
  }
}

const MenubarContext = createContext<MenubarBar>()

/** A row of menus, each `MenubarMenu` one of its items. */
function Menubar(props: {
  /** Base UI's: the arrow keys go round from the last menu to the first. */
  loopFocus?: boolean | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "loopFocus",
    "class",
    "sx",
    "children",
  ])
  const bar = new MenubarBar()
  let element: HTMLDivElement | undefined
  createEffect(() => (bar.loopFocus = local.loopFocus ?? true))
  onMount(() => {
    if (element) onCleanup(bar.attach(element))
  })
  return (
    <MenubarContext.Provider value={bar}>
      <div
        ref={(node) => (element = node)}
        data-slot="menubar"
        role="menubar"
        aria-orientation="horizontal"
        data-orientation="horizontal"
        {...rest}
        {...styleProps(local.class, menubar.root, local.sx)}
      >
        {local.children}
      </div>
    </MenubarContext.Provider>
  )
}

/**
 * One of the bar's menus, DropdownMenu's: Ark UI's menu, open as the bar asks, its trigger named so
 * the bar finds it. It takes DropdownMenu's props and renders no element.
 */
function MenubarMenu(props: {
  /** Controlled with `onOpenChange`, or `defaultOpen` for a menu that keeps its own. */
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  /** As DropdownMenu's, a details object: `{ open }`. */
  onOpenChange?: ((details: { open: boolean }) => void) | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "open",
    "defaultOpen",
    "onOpenChange",
    "children",
  ])
  // Its own state while the caller keeps none, so the bar can switch it.
  const [own, setOwn] = createSignal(local.defaultOpen ?? false)
  const open = () => local.open ?? own()
  const setOpen = (next: boolean) => {
    setOwn(next)
    local.onOpenChange?.({ open: next })
  }
  const trigger = `menubar-trigger-${createUniqueId()}`
  const bar = useContext(MenubarContext)
  if (bar) onCleanup(bar.add({ trigger, open, setOpen }))
  // Its rows go round from the last to the first, as Base UI's do; Ark's stop there unless told.
  return (
    <DropdownMenu
      open={open()}
      onOpenChange={(details: { open: boolean }) => setOpen(details.open)}
      ids={{ trigger }}
      loopFocus
      {...rest}
    >
      {local.children}
    </DropdownMenu>
  )
}

function MenubarPortal(props: { children?: JSX.Element | undefined }) {
  // Upstream's portal around the content. The content here draws its own portal, so this only
  // passes its children through, for markup written for both.
  return <>{props.children}</>
}

function MenubarGroup(props: {
  asChild?: MenuItemGroupProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["children"])
  return (
    <DropdownMenuGroup data-slot="menubar-group" {...rest}>
      {local.children}
    </DropdownMenuGroup>
  )
}

/** A row of the bar: the bar holds its tab stop. */
function MenubarTrigger(props: {
  asChild?: MenuTriggerProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <DropdownMenuTrigger
      data-slot="menubar-trigger"
      role="menuitem"
      {...rest}
      class={local.class}
      sx={[menubar.trigger, local.sx]}
    >
      {local.children}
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
  const [local, rest] = splitProps(
    mergeProps(
      { sideOffset: 8, align: "start", alignOffset: -4 } as const,
      props
    ),
    ["class", "sx", "children"]
  )
  return (
    <DropdownMenuContent
      data-slot="menubar-content"
      {...rest}
      class={local.class}
      sx={[menubar.content, local.sx]}
    >
      {local.children}
    </DropdownMenuContent>
  )
}

function MenubarItem(props: {
  inset?: boolean | undefined
  variant?: "default" | "destructive" | undefined
  /** Whether choosing it closes the menu, as DropdownMenu's item. */
  closeOnSelect?: boolean | undefined
  asChild?: MenuItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <DropdownMenuItem
      data-slot="menubar-item"
      {...rest}
      class={local.class}
      sx={[menubar.item, menubar.inset, local.sx]}
    >
      {local.children}
    </DropdownMenuItem>
  )
}

/** A row of its own, not DropdownMenu's: its check sits at the start. */
function MenubarCheckboxItem(props: {
  value?: string | undefined
  defaultChecked?: boolean | undefined
  inset?: boolean | undefined
  /** Controlled with `onCheckedChange`, or `defaultChecked` for an item that keeps its own, as Base UI's. */
  checked?: boolean | null | undefined
  /** As DropdownMenu's, a details object: `{ checked }`. */
  onCheckedChange?: ((details: { checked: boolean }) => void) | undefined
  /** It stays open when chosen, as Base UI's does, unless `closeOnSelect`. */
  closeOnSelect?: boolean | undefined
  asChild?: MenuCheckboxItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "value",
    "defaultChecked",
    "inset",
    "checked",
    "onCheckedChange",
    "closeOnSelect",
    "asChild",
    "class",
    "sx",
    "children",
  ])
  // The item's own state while the caller keeps none (`checked` is `null` then: a boolean would
  // read an absent one as `false`).
  const [own, setOwn] = createSignal(local.defaultChecked ?? false)
  // Ark names every item with `value`, which its select events report; one without it gets its own.
  const id = createUniqueId()
  return (
    <MenuCheckboxItem
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="menubar-checkbox-item"
      closeOnSelect={local.closeOnSelect ?? false}
      value={local.value ?? id}
      checked={local.checked ?? own()}
      onCheckedChange={(next: boolean) => (
        setOwn(next),
        local.onCheckedChange?.({ checked: next })
      )}
      data-inset={local.inset || undefined}
      {...rest}
      {...styleProps(
        local.class,
        menuRowBase,
        menubar.checkableRow,
        menubar.checkboxRow,
        local.sx
      )}
    >
      <span sx={menubar.indicator}>
        <MenuItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </MenuItemIndicator>
      </span>
      {local.children}
    </MenuCheckboxItem>
  )
}

function MenubarRadioGroup(props: {
  value?: string | undefined
  defaultValue?: string | undefined
  /** As DropdownMenu's, a details object: `{ value }`. */
  onValueChange?: ((details: { value: string }) => void) | undefined
  asChild?: MenuRadioItemGroupProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["children"])
  return (
    <DropdownMenuRadioGroup data-slot="menubar-radio-group" {...rest}>
      {local.children}
    </DropdownMenuRadioGroup>
  )
}

/** A row of its own, not DropdownMenu's: its check sits at the start. */
function MenubarRadioItem(props: {
  value: string
  inset?: boolean | undefined
  /** It stays open when chosen, as Base UI's does, unless `closeOnSelect`. */
  closeOnSelect?: boolean | undefined
  asChild?: MenuRadioItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "value",
    "inset",
    "closeOnSelect",
    "asChild",
    "class",
    "sx",
    "children",
  ])
  return (
    <MenuRadioItem
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="menubar-radio-item"
      closeOnSelect={local.closeOnSelect ?? false}
      value={local.value}
      data-inset={local.inset || undefined}
      {...rest}
      {...styleProps(local.class, menuRowBase, menubar.checkableRow, local.sx)}
    >
      <span sx={menubar.indicator}>
        <MenuItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </MenuItemIndicator>
      </span>
      {local.children}
    </MenuRadioItem>
  )
}

function MenubarLabel(props: {
  inset?: boolean | undefined
  asChild?: MenuItemGroupLabelProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  // The group's label: inside its group, as Base UI's label must be.
  return (
    <DropdownMenuLabel
      data-slot="menubar-label"
      {...rest}
      class={local.class}
      sx={[menubar.label, local.sx]}
    >
      {local.children}
    </DropdownMenuLabel>
  )
}

function MenubarSeparator(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx"])
  return (
    <DropdownMenuSeparator
      data-slot="menubar-separator"
      {...rest}
      class={local.class}
      sx={[menubar.separator, local.sx]}
    />
  )
}

function MenubarShortcut(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["children"])
  return (
    <DropdownMenuShortcut data-slot="menubar-shortcut" {...rest}>
      {local.children}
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
  const [local, rest] = splitProps(props, ["children"])
  // Its rows go round from the last to the first, as Base UI's do; Ark's stop there unless told.
  return (
    <DropdownMenuSub loopFocus {...rest}>
      {local.children}
    </DropdownMenuSub>
  )
}

function MenubarSubTrigger(props: {
  inset?: boolean | undefined
  asChild?: MenuTriggerItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <DropdownMenuSubTrigger
      data-slot="menubar-sub-trigger"
      {...rest}
      class={local.class}
      sx={[menubar.inset, local.sx]}
    >
      {local.children}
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
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <DropdownMenuSubContent
      data-slot="menubar-sub-content"
      {...rest}
      class={local.class}
      sx={[menubar.subContent, local.sx]}
    >
      {local.children}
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
