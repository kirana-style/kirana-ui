/**
 * What each of the catalog's Svelte components takes from json-render (its props, the state paths
 * bound to them, its events), and what the fields share: a value held in json-render's state when
 * the spec binds it, else by the component, and a field's checks. Each takes getters, so it follows
 * the props as they change.
 */
import { getStateContext, getValidationContext } from "@json-render/svelte"
import type { BaseComponentProps } from "@json-render/svelte"
import { onMount, untrack } from "svelte"
import type { z } from "zod"

import type { components } from "../../../../lib/json-render"

type Catalog = typeof components

/** A catalog component's props, as the spec gives them (expressions resolved). */
export type PropsOf<K extends keyof Catalog> = z.infer<Catalog[K]["props"]>

/** The props json-render gives a component of the catalog `K`. */
export type ElementProps<K extends keyof Catalog> = BaseComponentProps<
  PropsOf<K>
>

/**
 * A value bound to json-render's state when the spec binds it (`binding()`), else the component's
 * own, starting at `initial()`.
 */
export function useValue<T>(
  source: () => T | null | undefined,
  binding: () => string | undefined,
  initial: () => T
) {
  const store = getStateContext()
  let own = $state<T>(untrack(() => source() ?? initial()))
  return {
    get value(): T {
      return binding() ? (source() ?? initial()) : own
    },
    set(next: T) {
      const path = binding()
      if (path) store.set(path, next)
      else own = next
    },
  }
}

type Check = {
  type: string
  message: string
  args?: Record<string, unknown> | undefined
}

/**
 * A field's checks, run when `validateOn` says (`fallback` when it does not), on a bound value
 * alone: json-render validates the state at its path. The field is registered once it is on the
 * page, so the `validateForm` action runs its checks too.
 */
export function useChecks(
  binding: () => string | undefined,
  checks: () => Check[] | null | undefined,
  validateOn: () => "change" | "blur" | "submit" | null | undefined,
  fallback: "change" | "blur"
) {
  const validation = getValidationContext()
  const config = () => ({
    checks: (checks() ?? []).map(({ args, ...check }) =>
      args === undefined ? check : { ...check, args }
    ),
    validateOn: validateOn() ?? fallback,
  })
  const active = () => Boolean(binding() && checks()?.length)

  onMount(() => {
    const path = binding()
    if (path && active()) validation.registerField(path, config())
    return () => {
      if (path) validation.clear(path)
    }
  })

  return {
    /** The first check that fails, once the field has been checked. */
    get error(): string | undefined {
      const path = binding()
      return path ? validation.fieldStates[path]?.result?.errors[0] : undefined
    },
    on(moment: "change" | "blur") {
      const path = binding()
      if (path && active() && config().validateOn === moment)
        validation.validate(path, config())
    },
  }
}
