/**
 * Kirana Primitives' message scroller for Solid's parts on Solid 1, where the primitives' Solid
 * adapter (written for Solid 2) does not run: its framework-free controller,
 * `createMessageScroller` from `@kirana-ui/core/message-scroller`, with each of its parts put on the
 * element Solid draws by the core's `bind`, which writes the part's attributes as they change,
 * listens for its events and does its work in the page.
 *
 * The controller and its parts read their options through the core's own signals, which Solid
 * does not track: each is held in one and set again as what it reads changes (`follow`), so an
 * item whose id arrives after it is drawn is named by it. What the controller says (`atTop`,
 * `atBottom`, `state`) is read back as a Solid accessor with `read`.
 */
import { bind, signal } from "@kirana-ui/core"
import type { Part, ReadonlySignal } from "@kirana-ui/core"
import { createMessageScroller } from "@kirana-ui/core/message-scroller"
import type {
  MessageScroller,
  MessageScrollerButtonOptions,
  MessageScrollerItemOptions,
  MessageScrollerProps,
} from "@kirana-ui/core/message-scroller"
import {
  createComputed,
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  on,
  onCleanup,
  onMount,
  untrack,
  useContext,
} from "solid-js"
import type { Accessor } from "solid-js"

/** Whether two option objects say the same, entry for entry. */
function sameEntries<T extends object>(a: T, b: T) {
  const keys = Object.keys(a) as (keyof T)[]
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(a[key], b[key]))
  )
}

/** A core signal holding what `options` gives, set again whenever that changes. */
function follow<T extends object>(options: () => T): ReadonlySignal<T> {
  const held = signal(untrack(options), sameEntries)
  createComputed(on(options, (next) => held.set(next), { defer: true }))
  return held
}

/** A core signal as a Solid accessor: in a tracking scope, it follows every change. */
export function read<T>(source: ReadonlySignal<T>): Accessor<T> {
  const [value, setValue] = createSignal(source.peek())
  onCleanup(source.subscribe(() => setValue(() => source.peek())))
  return value
}

/**
 * Puts `part` on the element given to the returned `ref` once it is in the page, and on the next
 * one given in its place, for as long as the component that called it is drawn. It is bound in an
 * effect, after Solid has written the element's attributes, which the core's `bind` reads as it
 * binds: an `id`, a `role`, an `aria-label`, an `aria-relevant` or an `aria-roledescription` of the
 * caller's wins over the one the part gives as a default (the viewport's "Messages", the
 * content's `log`), as on the primitives' adapters.
 */
export function usePart(part: Part) {
  const [element, setElement] = createSignal<HTMLElement>()
  createEffect(() => {
    const node = element()
    if (node) onCleanup(untrack(() => bind(node, part)))
  })
  return (node: HTMLElement) => {
    setElement(node)
  }
}

/** The root's options: every prop of the primitive's but its `id`, which the root makes. */
export type MessageScrollerRootOptions = Omit<MessageScrollerProps, "id">

/**
 * The controller, given the root's options: where it begins (`initial`) is read once, the rest
 * whenever it is needed. It lives as long as the component that made it.
 */
export function createMessageScrollerRoot(
  options: () => MessageScrollerRootOptions
): MessageScroller {
  const id = createUniqueId()
  const scroller = createMessageScroller(follow(() => ({ ...options(), id })))
  onMount(() => onCleanup(scroller.mount()))
  return scroller
}

/** A message's part, its id and whether it begins a turn followed as they change. */
export function createMessageScrollerItem(
  scroller: MessageScroller,
  options: () => MessageScrollerItemOptions
): Part {
  const held = follow(options)
  return scroller.item(() => held.get())
}

/** A button's part, the end it goes to and how followed as they change. */
export function createMessageScrollerButton(
  scroller: MessageScroller,
  options: () => MessageScrollerButtonOptions
): Part {
  const held = follow(options)
  return scroller.buttonPart(() => held.get())
}

/** The controller, for the parts inside its root. */
export const MessageScrollerPartsContext = createContext<MessageScroller>()

/** The controller of the root `part` is drawn in. */
export function useMessageScrollerParts(part: string): MessageScroller {
  const scroller = useContext(MessageScrollerPartsContext)
  if (!scroller)
    throw new Error(`${part} must be used within a MessageScroller.`)
  return scroller
}
