/**
 * Angular's popups (Popover, Tooltip, Hover Card, the menus, Select): the registry's own layer, on
 * `@floating-ui/dom`, drawing Base UI's markup. ng-primitives' overlays render a template the trigger
 * is bound to in the caller's template, which a part's code cannot set, and write `data-placement`
 * where Base UI writes `data-side` and `data-align`; so these parts keep shadcn/ui's composition
 * (`<button kuiPopoverTrigger>` beside `<div kuiPopoverContent>`) and Base UI's attributes.
 *
 * A root provides a `Popup` (`POPUP`): whether it is open, its trigger, its popup's id. The trigger
 * (`popupTrigger`) writes `aria-expanded`, `aria-controls` and `data-popup-open`. The content
 * (`popupSurface`) lives in the caller's tree while closed only as Angular's: its element is out of
 * the page, and opening puts it in a portal at the end of the body, inside a positioner placed
 * against the trigger. Both get Base UI's `data-open`/`data-closed`, `data-side`, `data-align`, the
 * popup its first frame (`data-starting-style`) and its exit (`data-ending-style`, held until its
 * animations end), the positioner `--anchor-width`, `--available-width`, `--available-height` and
 * `--transform-origin`. A press outside and Escape close it.
 */
import {
  DestroyRef,
  ElementRef,
  InjectionToken,
  effect,
  inject,
  signal,
  untracked,
} from "@angular/core"
import type { WritableSignal } from "@angular/core"
import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  size,
} from "@floating-ui/dom"
import type { Placement } from "@floating-ui/dom"
import { props } from "@kirana-style/core"
import type { StyleHandle } from "@kirana-style/core"

import { exitFinished } from "./presence"

let next = 0

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export type Side =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "inline-start"
  | "inline-end"
export type Align = "start" | "center" | "end"

/** Why a popup opened or closed, for a root that reacts differently (a menu's keyboard). */
export type PopupReason = "trigger" | "outside" | "escape" | "item" | "hover"

/** One popup's state, shared by its root, trigger and content. */
export class Popup {
  readonly open: WritableSignal<boolean> = signal(false)
  readonly trigger = signal<HTMLElement | null>(null)
  /** Another element to place against, where it is not the trigger (a context menu's point). */
  readonly anchor = signal<
    HTMLElement | { getBoundingClientRect: () => DOMRect } | null
  >(null)
  readonly id = `kui-popup-${next++}`
  readonly triggerId = `kui-popup-trigger-${next++}`
  /** The popup's element, once its content has rendered. */
  readonly popup = signal<HTMLElement | null>(null)
  reason: PopupReason = "trigger"
  /** The popups opened from inside this one (a submenu), which a press in does not dismiss it. */
  readonly children = new Set<Popup>()
  #changed?: (open: boolean) => void

  /** Whether a node is in its trigger, its popup or a popup opened from it. */
  contains(node: Node): boolean {
    if (this.popup()?.contains(node) || this.trigger()?.contains(node))
      return true
    for (const child of this.children) if (child.contains(node)) return true
    return false
  }

  onChange(listener: (open: boolean) => void) {
    this.#changed = listener
  }

  setOpen(open: boolean, reason: PopupReason = "trigger") {
    if (this.open() === open) return
    this.reason = reason
    this.open.set(open)
    this.#changed?.(open)
  }
}

export const POPUP = new InjectionToken<Popup>("kui popup")

/** A root's `Popup`, following its `open` input when given, from `defaultOpen` otherwise. */
export function providePopup() {
  return { provide: POPUP, useFactory: () => new Popup() }
}

/**
 * Its `open` and `defaultOpen` inputs onto the popup, and `openChange` from it, for a root part.
 */
export function popupRoot(
  popup: Popup,
  open: () => boolean | undefined,
  defaultOpen: () => boolean,
  emit: (open: boolean) => void
) {
  let first = true
  effect(() => {
    const controlled = open()
    const initial = defaultOpen()
    untracked(() => {
      if (controlled !== undefined) popup.open.set(controlled)
      else if (first && initial) popup.open.set(true)
      first = false
    })
  })
  popup.onChange(emit)
}

/**
 * A `<button>` submits the form it sits in unless its `type` says otherwise: one that opens or
 * closes a popup only does that, unless its caller gave it a type.
 */
export function plainButton(element: HTMLElement) {
  if (element.localName === "button" && !element.hasAttribute("type"))
    element.setAttribute("type", "button")
}

/** The trigger's attributes, and its press toggling the popup (`toggle: false` leaves it to the part). */
export function popupTrigger(
  popup: Popup,
  options: {
    haspopup?: string | undefined
    toggle?: boolean | undefined
    aria?: boolean | undefined
  } = {}
) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  popup.trigger.set(element)
  plainButton(element)
  if (!element.id) element.id = popup.triggerId
  if (options.haspopup) element.setAttribute("aria-haspopup", options.haspopup)
  effect(() => {
    const open = popup.open()
    const aria = options.aria !== false
    if (aria) element.setAttribute("aria-expanded", String(open))
    if (open) {
      if (aria) element.setAttribute("aria-controls", popup.id)
      element.setAttribute("data-popup-open", "")
    } else {
      element.removeAttribute("aria-controls")
      element.removeAttribute("data-popup-open")
    }
  })
  if (options.toggle !== false) {
    const press = () => popup.setOpen(!popup.open(), "trigger")
    element.addEventListener("click", press)
    inject(DestroyRef).onDestroy(() =>
      element.removeEventListener("click", press)
    )
  }
  return element
}

/**
 * A trigger that opens its popup while the pointer rests on it or it has focus (Tooltip, Hover
 * Card): after `delay` ms, closed `closeDelay` ms after the pointer leaves both it and the popup.
 */
export function hoverTrigger(
  popup: Popup,
  delay: () => number,
  closeDelay: () => number
) {
  const element = popupTrigger(popup, { toggle: false, aria: false })
  let timer: ReturnType<typeof setTimeout> | undefined
  const later = (open: boolean, wait: number) => {
    clearTimeout(timer)
    if (wait <= 0) popup.setOpen(open, "hover")
    else timer = setTimeout(() => popup.setOpen(open, "hover"), wait)
  }
  const enter = () => later(true, delay())
  const leave = (event: PointerEvent) => {
    if (popup.popup()?.contains(event.relatedTarget as Node)) return
    later(false, closeDelay())
  }
  const focus = () => {
    if (element.matches(":focus-visible")) later(true, 0)
  }
  const blur = () => later(false, 0)
  const press = () => later(false, 0)
  element.addEventListener("pointerenter", enter)
  element.addEventListener("pointerleave", leave)
  element.addEventListener("focus", focus)
  element.addEventListener("blur", blur)
  element.addEventListener("pointerdown", press)
  // The popup keeps itself open while the pointer is on it.
  effect((cleanup) => {
    const surface = popup.popup()
    if (!surface) return
    const stay = () => clearTimeout(timer)
    const away = (event: PointerEvent) => {
      if (element.contains(event.relatedTarget as Node)) return
      later(false, closeDelay())
    }
    surface.addEventListener("pointerenter", stay)
    surface.addEventListener("pointerleave", away)
    cleanup(() => {
      surface.removeEventListener("pointerenter", stay)
      surface.removeEventListener("pointerleave", away)
    })
  })
  inject(DestroyRef).onDestroy(() => {
    clearTimeout(timer)
    element.removeEventListener("pointerenter", enter)
    element.removeEventListener("pointerleave", leave)
    element.removeEventListener("focus", focus)
    element.removeEventListener("blur", blur)
    element.removeEventListener("pointerdown", press)
  })
}

export type SurfaceOptions = {
  side: () => Side
  align: () => Align
  sideOffset: () => number
  alignOffset: () => number
  /** The positioner's own styles (`popover.positioner`). */
  positioner?: StyleHandle | undefined
  /** The popup's role (`dialog`, `menu`, `tooltip`); none when the part sets its own. */
  role?: string | undefined
  /**
   * What takes focus when it opens: its first tabbable element, or the popup when it has none
   * (`first`, Base UI's popover), or the popup itself (`popup`, a menu, whose keys move the
   * highlight).
   */
  focus?: "first" | "popup" | undefined
  /**
   * Places it itself instead of against a side (Select's item aligned with its trigger): returns
   * false to fall back to the side.
   */
  placeSelf?:
    | ((positioner: HTMLElement, anchor: HTMLElement) => boolean)
    | undefined
  /** Placed against the viewport (`fixed`, a context menu at the pointer) or the page (`absolute`). */
  strategy?: "absolute" | "fixed" | undefined
  /** Escape, where it does more than close this popup (a menu closes its whole tree). */
  onEscape?: (() => void) | undefined
  /** Close on a press outside the trigger and the popup. */
  dismissOutside?: boolean | undefined
  /** Called once placed, with the side and alignment it took. */
  onPlaced?: ((side: Side, align: Align) => void) | undefined
  /** The portal's own `data-slot` (Hover Card's `hover-card-portal`). */
  portalSlot?: string | undefined
  /** Its arrow, placed along the side it opened on (Tooltip's). */
  arrow?: (() => HTMLElement | null) | undefined
}

const physical = (side: Side, rtl: boolean) =>
  side === "inline-start"
    ? rtl
      ? "right"
      : "left"
    : side === "inline-end"
      ? rtl
        ? "left"
        : "right"
      : side

export function popupSurface(popup: Popup, options: SurfaceOptions) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  const destroy = inject(DestroyRef)
  const portal = document.createElement("div")
  portal.setAttribute("data-base-ui-portal", "")
  if (options.portalSlot) portal.setAttribute("data-slot", options.portalSlot)
  const positioner = document.createElement("div")
  positioner.setAttribute("role", "presentation")
  if (options.positioner)
    positioner.className = props(options.positioner).className ?? ""
  positioner.style.cssText = `position: ${options.strategy ?? "absolute"}; top: 0px; left: 0px;`
  portal.append(positioner)
  element.id = popup.id
  element.tabIndex = -1
  if (options.role) element.setAttribute("role", options.role)
  popup.popup.set(element)

  const both = (name: string, value: string | null) => {
    for (const node of [positioner, element, options.arrow?.()])
      if (!node) continue
      else if (value === null) node.removeAttribute(name)
      else node.setAttribute(name, value)
  }
  const flush = () => void getComputedStyle(element).getPropertyValue("opacity")
  let stop: (() => void) | undefined
  let run = 0
  let first = true

  const place = async () => {
    const anchor = popup.anchor() ?? popup.trigger()
    if (!anchor) return
    if (options.placeSelf && anchor instanceof HTMLElement) {
      if (options.placeSelf(positioner, anchor)) return
      positioner.style.cssText = `position: ${options.strategy ?? "absolute"}; top: 0px; left: 0px;`
    }
    const rtl =
      getComputedStyle(popup.trigger() ?? document.documentElement)
        .direction === "rtl"
    const side = options.side()
    const align = options.align()
    const placement = (physical(side, rtl) +
      (align === "center" ? "" : `-${align}`)) as Placement
    const arrowElement = options.arrow?.() ?? null
    let availableWidth = 0
    let availableHeight = 0
    const result = await computePosition(anchor as Element, positioner, {
      placement,
      strategy: options.strategy ?? "absolute",
      middleware: [
        // Base UI moves a centred popup by `alignOffset` too; Floating UI's `alignmentAxis` only
        // moves an aligned one.
        offset(
          align === "center"
            ? {
                mainAxis: options.sideOffset(),
                crossAxis: options.alignOffset(),
              }
            : {
                mainAxis: options.sideOffset(),
                alignmentAxis: options.alignOffset(),
              }
        ),
        flip({ padding: 5 }),
        shift({ padding: 5 }),
        size({
          padding: 5,
          apply: (state) => {
            availableWidth = state.availableWidth
            availableHeight = state.availableHeight
          },
        }),
        ...(arrowElement ? [arrowMiddleware({ element: arrowElement })] : []),
      ],
    })
    const [placedSide, placedAlign = "center"] = result.placement.split(
      "-"
    ) as [string, Align | undefined]
    // The side as asked for, where it is logical and was not flipped.
    const finalSide = (
      physical(side, rtl) === placedSide ? side : placedSide
    ) as Side
    const rect = anchor.getBoundingClientRect()
    const scrollX = options.strategy === "fixed" ? 0 : window.scrollX
    const scrollY = options.strategy === "fixed" ? 0 : window.scrollY
    const anchorX = rect.left + scrollX + rect.width / 2 - result.x
    const anchorY = rect.top + scrollY + rect.height / 2 - result.y
    const gap = options.sideOffset()
    // Along the side: the anchor's centre, or the aligned edge (`0%`, `100%`), as Base UI writes it.
    const vertical = placedSide === "top" || placedSide === "bottom"
    const along =
      placedAlign === "center"
        ? `${vertical ? anchorX : anchorY}px`
        : placedAlign === "start"
          ? "0%"
          : "100%"
    const origin =
      placedSide === "bottom"
        ? `${along} ${-gap}px`
        : placedSide === "top"
          ? `${along} calc(100% + ${gap}px)`
          : placedSide === "left"
            ? `calc(100% + ${gap}px) ${along}`
            : `${-gap}px ${along}`
    const style = positioner.style
    // Base UI's is the viewport's width inside the collision padding, whatever the side; Floating
    // UI's `size` gives the room on the side it opened on.
    style.setProperty(
      "--available-width",
      `${Math.max(availableWidth, document.documentElement.clientWidth - 10)}px`
    )
    style.setProperty("--available-height", `${availableHeight}px`)
    style.setProperty("--anchor-width", `${rect.width}px`)
    style.setProperty("--anchor-height", `${rect.height}px`)
    style.setProperty("--transform-origin", origin)
    style.transform = `translate(${Math.round(result.x)}px, ${Math.round(result.y)}px)`
    both("data-side", finalSide)
    both("data-align", placedAlign)
    if (arrowElement) {
      const { x, y } = result.middlewareData.arrow ?? {}
      arrowElement.style.position = "absolute"
      arrowElement.style.left = x === undefined ? "" : `${x}px`
      arrowElement.style.top = y === undefined ? "" : `${y}px`
      for (const [name, value] of [
        ["data-side", finalSide],
        ["data-align", placedAlign],
      ] as const)
        arrowElement.setAttribute(name, value)
    }
    options.onPlaced?.(finalSide, placedAlign)
  }

  const outside = (event: PointerEvent) => {
    if (popup.contains(event.target as Node)) return
    popup.setOpen(false, "outside")
  }
  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !popup.open()) return
    event.stopPropagation()
    if (options.onEscape) return options.onEscape()
    popup.setOpen(false, "escape")
    popup.trigger()?.focus({ preventScroll: true })
  }

  const show = () => {
    run++
    if (!portal.isConnected) document.body.append(portal)
    positioner.append(element)
    both("data-closed", null)
    both("data-open", "")
    element.removeAttribute("data-ending-style")
    void place()
    stop?.()
    const anchor = popup.anchor() ?? popup.trigger()
    if (anchor instanceof Element)
      stop = autoUpdate(anchor, positioner, () => void place())
    if (first) {
      first = false
    } else {
      element.setAttribute("data-starting-style", "")
      flush()
      element.removeAttribute("data-starting-style")
    }
    if (options.dismissOutside !== false)
      document.addEventListener("pointerdown", outside, true)
    document.addEventListener("keydown", onEscape, true)
    // Its first tabbable element, or the popup itself, as Base UI's initial focus.
    if (options.focus)
      queueMicrotask(() =>
        (
          (options.focus === "first"
            ? element.querySelector<HTMLElement>(TABBABLE)
            : null) ?? element
        ).focus({ preventScroll: true })
      )
  }

  const hide = (animate: boolean) => {
    const current = ++run
    document.removeEventListener("pointerdown", outside, true)
    document.removeEventListener("keydown", onEscape, true)
    if (!portal.isConnected) {
      element.remove()
      return
    }
    both("data-open", null)
    both("data-closed", "")
    const done = () => {
      if (current !== run) return
      stop?.()
      stop = undefined
      element.removeAttribute("data-ending-style")
      portal.remove()
    }
    if (!animate) return done()
    element.setAttribute("data-ending-style", "")
    flush()
    void exitFinished(element).then(done)
  }

  effect(() => {
    const open = popup.open()
    untracked(() => {
      if (open) show()
      else {
        hide(!first)
        first = false
      }
    })
  })
  // Moved to another anchor while open (a navigation menu's next trigger): placed against it.
  effect(() => {
    const anchor = popup.anchor() ?? popup.trigger()
    untracked(() => {
      if (!popup.open() || !portal.isConnected || !(anchor instanceof Element))
        return
      stop?.()
      stop = autoUpdate(anchor, positioner, () => void place())
    })
  })
  destroy.onDestroy(() => {
    stop?.()
    document.removeEventListener("pointerdown", outside, true)
    document.removeEventListener("keydown", onEscape, true)
    portal.remove()
  })
  return { place }
}
