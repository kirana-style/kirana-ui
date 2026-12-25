import {
  Component,
  ElementRef,
  afterEveryRender,
  computed,
  inject,
  input,
  output,
} from "@angular/core"
import type { OnInit } from "@angular/core"
import {
  Checkbox as UiCheckbox,
  CheckboxIndicator as UiCheckboxIndicator,
} from "@ui-sdk/angular/checkbox"
import type { CheckedState } from "@ui-sdk/angular/checkbox"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import {
  inputAfter,
  keepAriaInvalid,
  nameFromLabels,
} from "../../../lib/angular/control"
import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { feedHostInput } from "../../../lib/angular/host-input"
import { checkbox } from "../../../styles/checkbox.styles"

/**
 * A checkbox: `<span kuiCheckbox id="…" [checked]="on" (checkedChange)="…">`, on ui-sdk's checkbox
 * (`uiCheckbox`), which writes `role="checkbox"`, `aria-checked`, `data-checked` and
 * `data-indeterminate`, mounts its indicator while checked or indeterminate, and draws the hidden
 * native checkbox after the box, which a form reaches. A `<label for>` reaches that input too:
 * the box is a `span`, which a label does not name or press, so the `id` is the input's, and the
 * box gives its own element's `id` up. Its `defaultChecked`, `disabled`, `required` and `name` are
 * ui-sdk's.
 *
 * `checked` and `indeterminate` are Base UI's, which ui-sdk takes as one state
 * (`checked="indeterminate"`). `checkedChange` is the registry's, a `boolean` as upstream's callers
 * take it, where ui-sdk's reports that state; `indeterminateChange` tells that a press took a box
 * out of its indeterminate state, which the caller's `indeterminate` then says. Both halves of
 * `[(checked)]` must be one directive's in Angular, so a caller binds `[checked]` and
 * `(checkedChange)` apart.
 */
@Component({
  selector: "span[kuiCheckbox]",
  imports: [IconPlaceholder, KeepSlot, SxDirective, UiCheckboxIndicator],
  hostDirectives: [
    {
      directive: UiCheckbox,
      inputs: ["defaultChecked", "disabled", "required", "name"],
    },
  ],
  providers: [provideSxPart()],
  host: {
    // The hidden input's: Angular leaves the caller's static `id` on this element too.
    "[attr.id]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <span *uiCheckboxIndicator kuiSlot="checkbox-indicator" [sx]="indicator">
      <svg
        iconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
      ></svg>
    </span>
  `,
})
class Checkbox implements OnInit {
  readonly id = input<string>()
  readonly checked = input<boolean | undefined>(undefined)
  readonly indeterminate = input<boolean | undefined>(undefined)
  readonly ariaInvalid = input<string | boolean | undefined>(undefined, {
    alias: "aria-invalid",
  })
  readonly sx = input<SxInput>()
  readonly checkedChange = output<boolean>()
  readonly indeterminateChange = output<boolean>()
  protected readonly indicator = checkbox.indicator
  protected readonly part = computed(() => partSx(checkbox.root, this.sx()))

  private readonly box = inject(UiCheckbox)
  // Controlled while the caller gives `checked` or `indeterminate`; ui-sdk's own state otherwise.
  private readonly feedChecked = feedHostInput<
    CheckedState | undefined,
    unknown
  >(this.box.checked, () =>
    this.indeterminate() ? "indeterminate" : this.checked()
  )

  constructor() {
    keepSlot("checkbox")
    this.box.checkedChange.subscribe((state) => {
      if (this.indeterminate()) this.indeterminateChange.emit(false)
      this.checkedChange.emit(state === true)
    })
    // The `id` goes to the hidden input ui-sdk draws right after the box.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    // After every render: ui-sdk draws the input once the box is attached, which in a popup's
    // content is after the box's first render.
    afterEveryRender(() => {
      const id = this.id()
      const field = host.nextElementSibling
      if (!(field instanceof HTMLInputElement)) return
      if (id === undefined) field.removeAttribute("id")
      else if (field.id !== id) field.id = id
    })
    // ui-sdk writes `aria-invalid` only from its own Field; a bound `[aria-invalid]` is this
    // input, which Angular takes off the element, so the part writes it back.
    keepAriaInvalid(this.ariaInvalid)
    // ui-sdk names the element from the labels once, as it binds, which in a popup's content is
    // before the input has its `id`: read again here.
    nameFromLabels(inputAfter)
  }

  ngOnInit() {
    this.feedChecked()
  }
}

export { Checkbox }
