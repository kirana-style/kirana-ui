/**
 * What Angular's form controls on ng-primitives share (Switch, Checkbox, Radio Group's items …).
 *
 * `keepAriaInvalid`: ng-primitives' form-control binding owns `aria-invalid`, from an Angular form's
 * status, and clears the one a caller writes when no form is attached. Upstream's demos mark
 * an invalid control with `aria-invalid`, as Base UI's take it, so a part reads it as an input and
 * writes it again once ng-primitives has rendered, and takes it off again once it turns false.
 *
 * `nameFromLabels`: the name a `<label>` gives such a control.
 */
import {
  DestroyRef,
  ElementRef,
  afterEveryRender,
  afterRenderEffect,
  inject,
} from "@angular/core"
import type { Signal } from "@angular/core"

export function keepAriaInvalid(invalid: Signal<string | boolean | undefined>) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  // What this wrote, so a value that turns false takes off its own mark and no one else's.
  let written: string | undefined
  afterRenderEffect(() => {
    const value = invalid()
    if (value === undefined || value === false || value === "false") {
      if (
        written !== undefined &&
        element.getAttribute("aria-invalid") === written
      )
        element.removeAttribute("aria-invalid")
      written = undefined
      return
    }
    written = value === true || value === "" ? "true" : value
    element.setAttribute("aria-invalid", written)
  })
}

let madeLabels = 0

/**
 * The name a `<label>` gives a control drawn on an element of its own with its native input hidden
 * inside it (a switch, a checkbox, a radio). The label is the input's, by `for` or by standing
 * around it, so a press on it reaches the control; but the element focus lands on, the one with the
 * role, is not the input, and nothing names it. So that element takes the labels' ids as its
 * `aria-labelledby`, as Base UI's and Kirana Primitives' controls do, a label with no id given one;
 * not where the page names it itself (`aria-label`, an `aria-labelledby` of its own or its
 * library's). Read after every render, as a popup's content reaches the page after its control is
 * drawn, and as it takes focus. `inputOf` finds the native input: by default the one inside it.
 */
export function nameFromLabels(
  inputOf: (element: HTMLElement) => HTMLInputElement | null = (element) =>
    element.querySelector<HTMLInputElement>(":scope > input")
) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  let written: string | undefined
  const name = () => {
    if (element.hasAttribute("aria-label")) return
    const given = element.getAttribute("aria-labelledby")
    if (given !== null && given !== written) return
    const input = inputOf(element)
    const labels = [...(input?.labels ?? [])]
    const around = element.closest("label")
    if (labels.length === 0 && around) labels.push(around)
    const page = element.ownerDocument
    const ids = labels.map((label, index) => {
      if (!label.id) {
        const wanted = input?.id
          ? `${input.id}${index > 0 ? `-${index + 1}` : ""}-label`
          : undefined
        label.id =
          wanted && !page.getElementById(wanted)
            ? wanted
            : `kui-label-${++madeLabels}`
      }
      return label.id
    })
    const next = ids.length > 0 ? ids.join(" ") : undefined
    if (next === written) return
    if (next === undefined) element.removeAttribute("aria-labelledby")
    else element.setAttribute("aria-labelledby", next)
    written = next
  }
  afterEveryRender(name)
  element.addEventListener("focus", name)
  inject(DestroyRef).onDestroy(() => element.removeEventListener("focus", name))
}

/** The native input a library draws right after a control's element, as ui-sdk's does. */
export function inputAfter(element: HTMLElement) {
  const next = element.nextElementSibling
  return next instanceof HTMLInputElement ? next : null
}
