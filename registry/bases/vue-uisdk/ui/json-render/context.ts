/**
 * What each of the catalog's Vue components takes from json-render (its props, the state paths
 * bound to them, its events), and what the fields share: a value held in json-render's state when
 * the spec binds it, else by the component, and a field's checks.
 */
import { useFieldValidation, useStateStore } from "@json-render/vue"
import type { EventHandle } from "@json-render/vue"
import { computed, ref } from "vue"
import type { PropType, Ref } from "vue"
import type { z } from "zod"

import type { components } from "../../../../lib/json-render"

type Catalog = typeof components

/** A catalog component's props, as the spec gives them (expressions resolved). */
export type PropsOf<K extends keyof Catalog> = z.infer<Catalog[K]["props"]>

/** The props json-render gives a component of the catalog `K`. */
export function elementProps<K extends keyof Catalog>() {
  return {
    props: { type: Object as PropType<PropsOf<K>>, required: true },
    bindings: {
      type: Object as PropType<Record<string, string>>,
      default: undefined,
    },
    emit: {
      type: Function as PropType<(event: string) => void>,
      required: true,
    },
    on: {
      type: Function as PropType<(event: string) => EventHandle>,
      required: true,
    },
    loading: { type: Boolean, default: undefined },
  } as const
}

/**
 * A value bound to json-render's state when the spec binds it (`binding()`), else the component's
 * own, starting at `initial`.
 */
export function useValue<T>(
  source: () => T | null | undefined,
  binding: () => string | undefined,
  initial: T
) {
  const store = useStateStore()
  const own = ref(source() ?? initial) as Ref<T>
  const value = computed<T>(() =>
    binding() ? (source() ?? initial) : own.value
  )
  function set(next: T) {
    const path = binding()
    if (path) store.set(path, next)
    else own.value = next
  }
  return { value, set }
}

type Check = {
  type: string
  message: string
  args?: Record<string, unknown> | undefined
}

/**
 * A field's checks, run when `validateOn` says (`fallback` when it does not), on a bound value
 * alone: json-render validates the state at its path.
 */
export function useChecks(
  binding: string | undefined,
  checks: Check[] | null,
  validateOn: "change" | "blur" | "submit" | null,
  fallback: "change" | "blur"
) {
  const when = validateOn ?? fallback
  const active = Boolean(binding && checks?.length)
  const field = useFieldValidation(
    binding ?? "",
    active
      ? {
          checks: (checks ?? []).map(({ args, ...check }) =>
            args === undefined ? check : { ...check, args }
          ),
          validateOn: when,
        }
      : undefined
  )
  return {
    error: computed(() => field.errors.value[0]),
    on(moment: "change" | "blur") {
      if (active && when === moment) field.validate()
    },
  }
}
