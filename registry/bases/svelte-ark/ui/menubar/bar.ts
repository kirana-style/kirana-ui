// The bar of a menubar, the registry's own: Ark UI's menus have no bar to join, so this holds them
// in a row as Base UI's menubar does, over the DOM alone, so Vue's and Svelte's parts share it.

/** What the bar knows of each of its menus: its trigger's id, and its open state. */
export type MenubarMenuEntry = {
  readonly trigger: string
  readonly open: () => boolean
  readonly setOpen: (open: boolean) => void
}

/** The context key the bar is handed down with. */
export const MENUBAR = Symbol("menubar")

const TRIGGER = '[data-slot="menubar-trigger"]'

/**
 * A row of menus: the triggers are one tab stop, the arrow keys moving between them (round the
 * ends unless `loopFocus` is off, Home and End to the ends). Once a menu is open, the pointer on
 * another trigger opens that one, and the left and right arrows in the open menu move to the menu
 * beside, but for the arrow that opens a submenu from its trigger.
 */
export class MenubarBar {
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
