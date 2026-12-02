import { Directive, computed, input } from "@angular/core"
import { KpInput } from "@kirana-ui/angular"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { input as inputStyle } from "../../../styles/input.styles"

/**
 * A text input: `<input kuiInput>`, on Kirana Primitives' input (`KpInput`), which writes `disabled`
 * with `data-disabled` and says its state (`data-focused`, `data-filled`, `data-touched`,
 * `data-dirty`). Its value stays the element's own, so `[value]`, `ngModel` and a form control
 * bind as on a native one.
 */
@Directive({
  selector: "[kuiInput]",
  hostDirectives: [{ directive: KpInput, inputs: ["disabled"] }],
  providers: [provideSxPart()],
  host: {
    "data-slot": "input",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Input {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(inputStyle, this.sx()))
}

export { Input }
