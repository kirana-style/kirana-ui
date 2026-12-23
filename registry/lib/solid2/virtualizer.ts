/**
 * TanStack Virtual on Solid 2, in place of `@tanstack/solid-virtual`: that adapter is built on
 * Solid 1 (`createComputed`, `mergeProps`, `solid-js/store`) and takes Solid 1 as its peer, and
 * none is published for Solid 2. This is its `createVirtualizer`, on the core it wraps
 * (`@tanstack/virtual-core`), with everything of the core beside it.
 *
 * The options are read as an object's getters (`get count() { … }`): a change of what one reads
 * sets them again before the virtualizer is next read. `getVirtualItems()` and `getTotalSize()`
 * follow the virtualizer in JSX, memos and effects: a signal beside it is bumped on each change it
 * tells of (`onChange`), and read with them inside a tracking scope. Once a change is drawn, the
 * virtualizer is told so (`_willUpdate`), as React's adapter tells it after each render: it takes
 * the scroll element once that is in the page, and writes the scroll a change of rows asks for
 * (`followOnAppend`, `anchorTo: "end"`) once the rows drawn for it have their size.
 */
import {
  createEffect,
  createMemo,
  createSignal,
  getObserver,
  onSettled,
  untrack,
} from "solid-js"
import {
  Virtualizer,
  elementScroll,
  observeElementOffset,
  observeElementRect,
} from "@tanstack/virtual-core"
import type {
  Key,
  PartialKeys,
  VirtualizerOptions,
} from "@tanstack/virtual-core"

export * from "@tanstack/virtual-core"

/** The core's options, with an element's own observers and scroll as their defaults. */
export type SolidVirtualizerOptions<
  TScrollElement extends Element,
  TItemElement extends Element,
  TKey extends Key = Key,
> = PartialKeys<
  VirtualizerOptions<TScrollElement, TItemElement, TKey>,
  "observeElementRect" | "observeElementOffset" | "scrollToFn"
>

/** The options as they are now: each of the caller's getters read. */
function readOptions<T extends object>(options: T): T {
  const read = {} as T
  for (const key of Object.keys(options) as (keyof T)[])
    read[key] = options[key]
  return read
}

/**
 * A virtualizer of an element's rows, as `@tanstack/solid-virtual`'s `createVirtualizer`. Made in a
 * component, it lives as long as the component does: put it in the component that holds the rows,
 * so each time they are drawn anew (a popup opening) starts a virtualizer of its own.
 */
export function createVirtualizer<
  TScrollElement extends Element,
  TItemElement extends Element,
  TKey extends Key = Key,
>(
  options: SolidVirtualizerOptions<TScrollElement, TItemElement, TKey>
): Virtualizer<TScrollElement, TItemElement, TKey> {
  // Bumped on each change the virtualizer tells of, which can come while a row is drawn (its ref
  // measures it).
  const [version, setVersion] = createSignal(0, { ownedWrite: true })
  const resolve = (
    given: SolidVirtualizerOptions<TScrollElement, TItemElement, TKey>
  ): VirtualizerOptions<TScrollElement, TItemElement, TKey> => ({
    observeElementRect,
    observeElementOffset,
    scrollToFn: elementScroll,
    ...given,
    onChange: (instance, sync) => {
      setVersion((value) => value + 1)
      given.onChange?.(instance, sync)
    },
  })
  const virtualizer = new Virtualizer<TScrollElement, TItemElement, TKey>(
    resolve(untrack(() => readOptions(options)))
  )

  // The options set again as what they read changes. Untracked inside: setting them reads the
  // virtualizer, which would otherwise read this memo from within it.
  const applied = createMemo(() => {
    const given = readOptions(options)
    untrack(() => virtualizer.setOptions(resolve(given)))
    return given
  })

  // The reads that draw the rows follow the options and every change.
  const follow = () => {
    if (!getObserver()) return
    applied()
    version()
  }
  const getVirtualItems = virtualizer.getVirtualItems
  const getTotalSize = virtualizer.getTotalSize
  virtualizer.getVirtualItems = Object.assign(
    () => {
      follow()
      return getVirtualItems()
    },
    { updateDeps: getVirtualItems.updateDeps }
  )
  virtualizer.getTotalSize = () => {
    follow()
    return getTotalSize()
  }

  // In the page: the scroll element is there to be taken.
  onSettled(() => {
    const cleanup = virtualizer._didMount()
    virtualizer._willUpdate()
    return cleanup
  })
  // After each change is drawn.
  createEffect(
    () => [applied(), version()],
    () => {
      virtualizer._willUpdate()
    },
    { defer: true }
  )

  return virtualizer
}
