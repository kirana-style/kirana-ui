import { Directive, computed, input } from "@angular/core"
import { Toggle as UiToggle } from "@ui-sdk/angular/toggle"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { keepSlot } from "../../../lib/angular/uisdk-slot"
import { toggle, toggleScope } from "../../../styles/toggle.styles"

type ToggleVariants = NonNullable<Parameters<typeof toggle>[0]>

/**
 * A toggle button: `<button kuiToggle [(pressed)]="bold">`, on ui-sdk's toggle (`uiToggle`), which
 * writes `aria-pressed`, `data-pressed` and `type="button"`: its `[(pressed)]`, `defaultPressed`
 * and `disabled` are ui-sdk's.
 */
@Directive({
  selector: "button[kuiToggle]",
  hostDirectives: [
    {
      directive: UiToggle,
      inputs: ["pressed", "defaultPressed", "disabled"],
      outputs: ["pressedChange"],
    },
  ],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class Toggle {
  readonly variant = input<ToggleVariants["variant"]>("default")
  readonly size = input<ToggleVariants["size"]>("default")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(
      [
        toggleScope.anchor,
        toggle({ variant: this.variant(), size: this.size() }),
      ],
      this.sx()
    )
  )

  constructor() {
    keepSlot("toggle")
  }
}

export { Toggle, toggle as toggleVariants }
export type { ToggleVariants }
