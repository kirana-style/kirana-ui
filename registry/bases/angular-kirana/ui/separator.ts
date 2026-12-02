import { Directive, computed, input } from "@angular/core"
import { KpSeparator } from "@kirana-ui/angular"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { separator } from "../../../styles/separator.styles"

/**
 * A line between two groups: `<div kuiSeparator orientation="vertical">`, on Kirana Primitives'
 * separator (`KpSeparator`), which writes `role="separator"`, `aria-orientation` and
 * `data-orientation`, horizontal unless told otherwise.
 */
@Directive({
  selector: "[kuiSeparator]",
  hostDirectives: [{ directive: KpSeparator, inputs: ["orientation"] }],
  providers: [provideSxPart()],
  host: {
    "data-slot": "separator",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Separator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(separator, this.sx()))
}

export { Separator }
