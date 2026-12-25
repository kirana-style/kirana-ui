import {
  Component,
  ElementRef,
  afterEveryRender,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  Switch as UiSwitch,
  SwitchThumb as UiSwitchThumb,
} from "@ui-sdk/angular/switch"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  inputAfter,
  keepAriaInvalid,
  nameFromLabels,
} from "../../../lib/angular/control"
import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { switchStyles } from "../../../styles/switch.styles"

/**
 * A switch: `<span kuiSwitch id="…" [(checked)]="on">`, on ui-sdk's switch (`uiSwitch`), which
 * writes `role="switch"`, `aria-checked` and `data-checked`, and draws the hidden native checkbox
 * after the box, which a form reaches. A `<label for>` reaches that input too: the box is a
 * `span`, which a label does not name or press, so the `id` is the input's, and the box gives its
 * own element's `id` up. Its `[(checked)]`, `defaultChecked`, `disabled`, `required` and `name` are
 * ui-sdk's; `aria-invalid` marks it, as upstream's demos do.
 */
@Component({
  selector: "span[kuiSwitch]",
  imports: [KeepSlot, SxDirective, UiSwitchThumb],
  hostDirectives: [
    {
      directive: UiSwitch,
      inputs: ["checked", "defaultChecked", "disabled", "required", "name"],
      outputs: ["checkedChange"],
    },
  ],
  providers: [provideSxPart()],
  host: {
    // The hidden input's: Angular leaves the caller's static `id` on this element too.
    "[attr.id]": "null",
    "[attr.data-size]": "size()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<span uiSwitchThumb kuiSlot="switch-thumb" [sx]="thumb"></span>`,
})
class Switch {
  readonly id = input<string>()
  readonly ariaInvalid = input<string | boolean | undefined>(undefined, {
    alias: "aria-invalid",
  })
  readonly size = input<"sm" | "default">("default")
  readonly sx = input<SxInput>()
  protected readonly thumb = switchStyles.thumb
  protected readonly part = computed(() => partSx(switchStyles.root, this.sx()))

  constructor() {
    keepSlot("switch")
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
}

export { Switch }
