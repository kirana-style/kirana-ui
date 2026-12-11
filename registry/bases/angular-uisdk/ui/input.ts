import { Directive, computed, input } from "@angular/core"
import { Input as UiInput } from "@ui-sdk/angular/input"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { keepSlot } from "../../../lib/angular/uisdk-slot"
import { input as inputStyle } from "../../../styles/input.styles"

/**
 * A text input: `<input kuiInput>`, on ui-sdk's input (`uiInput`), which writes `disabled` with
 * `data-disabled` and says its state (`data-filled`, `data-readonly`, `data-required`). Its value
 * stays the element's own, so `[value]`, `ngModel` and a form control bind as on a native one.
 */
@Directive({
  selector: "[kuiInput]",
  hostDirectives: [{ directive: UiInput, inputs: ["disabled"] }],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class Input {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(inputStyle, this.sx()))

  constructor() {
    keepSlot("input")
  }
}

export { Input }
