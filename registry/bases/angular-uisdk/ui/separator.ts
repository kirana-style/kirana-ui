import { Directive, computed, input } from "@angular/core"
import { Separator as UiSeparator } from "@ui-sdk/angular/separator"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { keepSlot } from "../../../lib/angular/uisdk-slot"
import { separator } from "../../../styles/separator.styles"

/**
 * A line between two groups: `<div kuiSeparator orientation="vertical">`, on ui-sdk's separator
 * (`uiSeparator`), which writes `role="separator"`, `aria-orientation` and `data-orientation`,
 * horizontal unless told otherwise.
 */
@Directive({
  selector: "[kuiSeparator]",
  hostDirectives: [{ directive: UiSeparator, inputs: ["orientation"] }],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class Separator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(separator, this.sx()))

  constructor() {
    keepSlot("separator")
  }
}

export { Separator }
