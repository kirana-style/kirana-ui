import {
  Directive,
  InjectionToken,
  computed,
  inject,
  input,
  numberAttribute,
} from "@angular/core"
import {
  Toggle as UiToggle,
  ToggleGroup as UiToggleGroup,
} from "@ui-sdk/angular/toggle"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { keepSlot } from "../../../lib/angular/uisdk-slot"
import { toggleGroup } from "../../../styles/toggle-group.styles"
import { toggle, toggleScope } from "../../../styles/toggle.styles"

type ToggleVariants = NonNullable<Parameters<typeof toggle>[0]>

/** The group's look, which its items take unless they set their own. */
type GroupContext = {
  variant: () => ToggleVariants["variant"] | undefined
  size: () => ToggleVariants["size"] | undefined
  spacing: () => number
}
const TOGGLE_GROUP = new InjectionToken<GroupContext>("kui toggle group")

/**
 * Toggles that work as one: `<div kuiToggleGroup [defaultValue]="['bold']" multiple>`, on ui-sdk's
 * toggle group (`uiToggleGroup`), Base UI's API: its value is the pressed items' values, one at a
 * time unless `multiple`; its `value`, `defaultValue`, `multiple`, `deselectable` (whether the one
 * pressed item can be let go of), `disabled` and `orientation` are ui-sdk's, and so are
 * `valueChange`, the values as a list of strings, told what the user changed, and
 * `beforeValueChange`, told first, whose `cancel()` keeps the value. ui-sdk writes
 * `data-orientation` on the group and its items. `variant`, `size` and `spacing` (steps of 0.25rem
 * between the items, 0 joining them) reach the items.
 */
@Directive({
  selector: "[kuiToggleGroup]",
  hostDirectives: [
    {
      directive: UiToggleGroup,
      inputs: [
        "value",
        "defaultValue",
        "multiple",
        "deselectable",
        "disabled",
        "orientation",
      ],
      outputs: ["valueChange", "beforeValueChange"],
    },
  ],
  providers: [
    provideSxPart(),
    {
      provide: TOGGLE_GROUP,
      useFactory: (): GroupContext => {
        const group = inject(ToggleGroup)
        return {
          variant: group.variant,
          size: group.size,
          spacing: group.spacing,
        }
      },
    },
  ],
  host: {
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-spacing]": "spacing()",
    "[attr.multiple]": "null",
    "[style.--gap]": "spacing()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class ToggleGroup {
  readonly variant = input<ToggleVariants["variant"]>()
  readonly size = input<ToggleVariants["size"]>()
  readonly spacing = input(2, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(toggleGroup.root, this.sx()))

  constructor() {
    keepSlot("toggle-group")
  }
}

/**
 * One of its toggles: `<button kuiToggleGroupItem value="bold">`, ui-sdk's toggle (`uiToggle`)
 * with a `value`, which makes it one of the group's: its `value` and `disabled` are ui-sdk's.
 */
@Directive({
  selector: "button[kuiToggleGroupItem]",
  hostDirectives: [{ directive: UiToggle, inputs: ["value", "disabled"] }],
  providers: [provideSxPart()],
  host: {
    "[attr.data-variant]": "chosen().variant",
    "[attr.data-size]": "chosen().size",
    "[attr.data-spacing]": "group.spacing()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class ToggleGroupItem {
  readonly variant = input<ToggleVariants["variant"]>("default")
  readonly size = input<ToggleVariants["size"]>("default")
  readonly sx = input<SxInput>()
  protected readonly group = inject(TOGGLE_GROUP)
  protected readonly chosen = computed(() => ({
    variant: this.group.variant() || this.variant(),
    size: this.group.size() || this.size(),
  }))
  protected readonly part = computed(() =>
    partSx(
      [toggleScope.anchor, toggle(this.chosen()), toggleGroup.item],
      this.sx()
    )
  )

  constructor() {
    keepSlot("toggle-group-item")
  }
}

export { ToggleGroup, ToggleGroupItem }
