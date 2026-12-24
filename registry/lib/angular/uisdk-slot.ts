import {
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  inject,
} from "@angular/core"

/** The slots the parts on one element keep, and what puts the leading one there. */
type Keeper = {
  readonly slots: { readonly slot: string; readonly wins: boolean }[]
  readonly lead: () => string | undefined
  readonly observer?: MutationObserver | undefined
}

const keepers = new WeakMap<HTMLElement, Keeper>()

/**
 * Keeps the registry's slot on a ui-sdk part's element. ui-sdk writes its own `data-slot` on every
 * part (`tabs-tab`, `tabs-panel` …), again on each change of the part's state, over any a template
 * or a host binding gave; the registry's styles, its examples and shadcn/ui's markup name the parts
 * otherwise (`tabs-trigger`, `tabs-content`). So the element's `setAttribute` and
 * `removeAttribute` write the registry's slot whenever `data-slot` is written or removed, from
 * before ui-sdk binds: what ui-sdk reads back from the element is the registry's slot too (the
 * reset of the browser's popover styles it writes for a popup as it binds, keyed on the popup's
 * `data-slot`, which would otherwise miss and leave a backdrop as wide as its content). A watch on
 * the attribute puts it back if anything writes it another way. Call it in a part's constructor.
 *
 * Where two parts share an element (`<button kuiButton kuiPopoverTrigger>`), one that `wins` (a
 * trigger, a close) keeps its slot over one that does not (the button), as Base UI keeps a
 * trigger's slot on the element it renders; between two alike, the first.
 */
export function keepSlot(slot: string, { wins = false } = {}) {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  let keeper = keepers.get(host)
  if (!keeper) {
    const slots: Keeper["slots"] = []
    const lead = () => (slots.find((each) => each.wins) ?? slots[0])?.slot
    const set = Element.prototype.setAttribute
    const remove = Element.prototype.removeAttribute
    host.setAttribute = function (name: string, value: string) {
      set.call(this, name, name === "data-slot" ? (lead() ?? value) : value)
    }
    host.removeAttribute = function (name: string) {
      if (name !== "data-slot" || lead() === undefined) remove.call(this, name)
    }
    const put = () => {
      const kept = lead()
      if (kept !== undefined && host.getAttribute("data-slot") !== kept)
        set.call(host, "data-slot", kept)
    }
    const observer =
      typeof MutationObserver === "undefined"
        ? undefined
        : new MutationObserver(put)
    observer?.observe(host, {
      attributes: true,
      attributeFilter: ["data-slot"],
    })
    keeper = { slots, lead, observer }
    keepers.set(host, keeper)
  }
  const entry = { slot, wins }
  keeper.slots.push(entry)
  host.setAttribute("data-slot", slot)
  const kept = keeper
  inject(DestroyRef).onDestroy(() => {
    kept.slots.splice(kept.slots.indexOf(entry), 1)
    if (kept.slots.length) return host.setAttribute("data-slot", slot)
    kept.observer?.disconnect()
    keepers.delete(host)
    // The element's own methods again, the prototype's.
    delete (host as Partial<HTMLElement>).setAttribute
    delete (host as Partial<HTMLElement>).removeAttribute
  })
}

/**
 * `keepSlot` for an element a template draws, such as the one a structural ui-sdk part renders:
 * `<ng-template uiPopoverContent><div kuiSlot="popover-content">…</div></ng-template>`.
 */
@Directive({ selector: "[kuiSlot]" })
export class KeepSlot {
  constructor() {
    keepSlot(inject(new HostAttributeToken("kuiSlot")))
  }
}

/**
 * Leaves the attributes `held` names alone on an element a ui-sdk part binds: ui-sdk writes its
 * own on each change of the part's state (a slot where shadcn/ui's markup has none, a day's
 * `role="gridcell"` on day-picker's button, an arrow's `disabled` taken away), where the registry's
 * markup has none or another value. Writes and removals of those names through the element's
 * methods, ui-sdk's and Angular's bindings alike, are dropped; the function it returns writes one
 * (`null` removes it). Call it in a directive's constructor, before ui-sdk binds; not with
 * `keepSlot` on the same element.
 */
export function holdAttributes(held: (name: string) => boolean) {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  const set = host.setAttribute
  const remove = host.removeAttribute
  host.setAttribute = function (name: string, value: string) {
    if (!held(name)) set.call(this, name, value)
  }
  host.removeAttribute = function (name: string) {
    if (!held(name)) remove.call(this, name)
  }
  return (name: string, value: string | null = null) => {
    if (value === null) remove.call(host, name)
    else if (host.getAttribute(name) !== value) set.call(host, name, value)
  }
}

/**
 * An element a ui-sdk part binds that shadcn/ui's markup draws without a slot (day-picker's grid
 * and month steps, a carousel's scroller): ui-sdk's slot never lands on it.
 */
@Directive({ selector: "[kuiUnslotted]" })
export class Unslotted {
  constructor() {
    holdAttributes((name) => name === "data-slot")("data-slot")
  }
}

/** Where a popup renders, as Base UI's portal puts it: the body, so it inherits nothing of its trigger's surroundings. */
export function popupContainer(): HTMLElement | undefined {
  return typeof document === "undefined" ? undefined : document.body
}
