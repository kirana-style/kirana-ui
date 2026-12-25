/**
 * TanStack Form on Solid 2, in place of `@tanstack/solid-form`: that adapter is built on Solid 1
 * (`createComputed`, `mergeProps`, `splitProps` and `onMount`, none of which Solid 2 exports) and
 * takes Solid 1 as its peer, and none is published for Solid 2. This is its `createForm` and
 * `form.Field`, on the core it wraps (`@tanstack/form-core`): the form's methods are the core's
 * `FormApi`, and a field's children are given the field as an accessor, as the adapter gives it, read
 * again each time the field's state changes.
 */
import { FieldApi, FormApi } from "@tanstack/form-core"
import type { DeepKeys, DeepValue, FormOptions } from "@tanstack/form-core"
import { createSignal, onSettled, untrack } from "solid-js"
import type { Accessor } from "solid-js"
import type { JSX } from "@solidjs/web"

// The validators' types are left open: the forms validate with a schema, and what a field holds
// follows the form's data.
type Options<TFormData> = FormOptions<
  TFormData,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any
>

/** A field of the form's data at `TName`, as `form.Field`'s children are given it. */
export type FormField<TFormData, TName extends DeepKeys<TFormData>> = FieldApi<
  TFormData,
  TName,
  DeepValue<TFormData, TName>,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any,
  any
>

/**
 * A form, as `@tanstack/solid-form`'s `createForm`: the core's `FormApi` (`handleSubmit`, `reset`
 * …) with a `Field` component of its own. Made in a component, it lives as long as the component
 * does.
 */
export function createForm<TFormData>(options: () => Options<TFormData>) {
  const api = new FormApi(untrack(options))
  onSettled(() => api.mount())

  /**
   * One field of the form, by its `name` (`emails[0].address` for an array's item); `mode="array"`
   * for a list the field changes with `pushValue` and `removeValue`. Its children are given the
   * field as an accessor: `field().state.value`, `field().handleChange(value)`.
   */
  function Field<TName extends DeepKeys<TFormData>>(props: {
    name: TName
    mode?: "value" | "array" | undefined
    children: (field: Accessor<FormField<TFormData, TName>>) => JSX.Element
  }) {
    const field = new FieldApi({
      form: api,
      name: props.name,
      ...(props.mode === undefined ? {} : { mode: props.mode }),
    }) as FormField<TFormData, TName>
    // The same field, told again on each change of what it shows, so what reads it reads it anew:
    // its value and meta, and for a list its items' count and order alone (the core's
    // `_arrayVersion`), as the adapters track it, so a change inside one item leaves the list's
    // rows in place.
    const [state, setState] = createSignal(field, { equals: false })
    const watched = () => {
      const { value, meta } = field.state
      return [
        props.mode === "array" ? (meta._arrayVersion ?? 0) : value,
        meta.isTouched,
        meta.isBlurred,
        meta.isDirty,
        meta.errorMap,
        meta.errorSourceMap,
        meta.isValidating,
      ]
    }
    onSettled(() => {
      const unmount = field.mount()
      let last = watched()
      const subscription = field.store.subscribe(() => {
        const next = watched()
        if (next.every((part, index) => Object.is(part, last[index]))) return
        last = next
        setState(() => field)
      })
      return () => {
        subscription.unsubscribe()
        unmount()
      }
    })
    return untrack(() => props.children(state))
  }

  return Object.assign(api, { Field })
}
