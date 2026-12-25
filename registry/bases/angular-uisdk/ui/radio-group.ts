import {
  Component,
  Directive,
  ElementRef,
  afterEveryRender,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  Radio as UiRadio,
  RadioGroup as UiRadioGroup,
  RadioIndicator as UiRadioIndicator,
} from "@ui-sdk/angular/radio"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  inputAfter,
  keepAriaInvalid,
  nameFromLabels,
} from "../../../lib/angular/control"
import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { radioGroup } from "../../../styles/radio-group.styles"

/**
 * A radio group: `<div kuiRadioGroup [(value)]="plan">`, on ui-sdk's radio group (`uiRadioGroup`,
 * `role="radiogroup"`, the arrow keys moving between its items): its `[(value)]`, `defaultValue`
 * and `disabled` are ui-sdk's. `orientation` is kept for its callers and changes nothing, as Base
 * UI's group, whose arrows move both ways, takes none.
 */
@Directive({
  selector: "[kuiRadioGroup]",
  hostDirectives: [
    {
      directive: UiRadioGroup,
      inputs: ["value", "defaultValue", "disabled"],
      outputs: ["valueChange"],
    },
  ],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class RadioGroup {
  readonly orientation = input<"horizontal" | "vertical">()
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(radioGroup.root, this.sx()))

  constructor() {
    keepSlot("radio-group")
  }
}

/**
 * One of its radios: `<span kuiRadioGroupItem value="pro" id="…">`, on ui-sdk's radio
 * (`uiRadio`), which writes `role="radio"`, `aria-checked` and `data-checked`, mounts its indicator
 * while chosen, and draws the hidden native radio after the item, which a form reaches. A
 * `<label for>` reaches that input too: the item is a `span`, which a label does not name or
 * press, so the `id` is the input's, and the item gives its own element's `id` up. Its `value` and
 * `disabled` are ui-sdk's; it takes `aria-invalid`.
 */
@Component({
  selector: "span[kuiRadioGroupItem]",
  imports: [KeepSlot, SxDirective, UiRadioIndicator],
  hostDirectives: [{ directive: UiRadio, inputs: ["value", "disabled"] }],
  providers: [provideSxPart()],
  host: {
    // The hidden radio's: Angular leaves the caller's static `id` on this element too.
    "[attr.id]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <span *uiRadioIndicator kuiSlot="radio-group-indicator" [sx]="indicator">
      <span [sx]="dot"></span>
    </span>
  `,
})
class RadioGroupItem {
  readonly id = input<string>()
  readonly ariaInvalid = input<string | boolean | undefined>(undefined, {
    alias: "aria-invalid",
  })
  readonly sx = input<SxInput>()
  protected readonly indicator = radioGroup.indicator
  protected readonly dot = radioGroup.dot
  protected readonly part = computed(() => partSx(radioGroup.item, this.sx()))

  constructor() {
    keepSlot("radio-group-item")
    // The `id` goes to the hidden radio ui-sdk draws right after the item.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    let pressed: HTMLInputElement | undefined
    // After every render: ui-sdk draws the input once the box is attached, which in a popup's
    // content is after the box's first render.
    afterEveryRender(() => {
      const id = this.id()
      const field = host.nextElementSibling
      if (!(field instanceof HTMLInputElement)) return
      if (id === undefined) field.removeAttribute("id")
      else if (field.id !== id) field.id = id
      // A label's press reaches the hidden radio, where ui-sdk checks this item but focuses the
      // group's tab stop, the radio checked before, and leaves the tab stop there: focus goes to
      // the item pressed, as a native radio's label gives it.
      if (pressed === field) return
      pressed = field
      field.addEventListener("click", () => {
        if (!host.hasAttribute("data-disabled")) host.focus()
      })
    })
    // ui-sdk writes `aria-invalid` only from its own Field; a bound `[aria-invalid]` is this
    // input, which Angular takes off the element, so the part writes it back.
    keepAriaInvalid(this.ariaInvalid)
    // ui-sdk names the element from the labels once, as it binds, which in a popup's content is
    // before the input has its `id`: read again here.
    nameFromLabels(inputAfter)
  }
}

export { RadioGroup, RadioGroupItem }
