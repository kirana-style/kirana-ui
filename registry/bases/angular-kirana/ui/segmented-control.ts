import {
  Component,
  Directive,
  InjectionToken,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  KpSegmentedControl,
  KpSegmentedControlIndicator,
  KpSegmentedControlItem,
} from "@kirana-ui/angular"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { segmentedControl } from "../../../styles/segmented-control.styles"
import { tabs } from "../../../styles/tabs.styles"

type SegmentedControlSize = "sm" | "default" | "lg"

/** What a SegmentedControl hands its items, as React's context does: its size. */
const SEGMENTED_CONTROL = new InjectionToken<() => SegmentedControlSize>(
  "kui segmented control"
)

/**
 * One value chosen from a few: `<div kuiSegmentedControl [(value)]="view" aria-label="View">`, on
 * Kirana Primitives' segmented control (`KpSegmentedControl`), a radio group whose chosen surface,
 * drawn in its template, slides to a new choice. Its `[(value)]`, `defaultValue`, `disabled`,
 * `readOnly`, `required`, `name`, `form` and `loopFocus` are the primitive's, and so is
 * `(valueChanged)`, the change with why it happened.
 */
@Component({
  selector: "[kuiSegmentedControl]",
  imports: [KpSegmentedControlIndicator, SxDirective],
  hostDirectives: [
    {
      directive: KpSegmentedControl,
      inputs: [
        "value",
        "defaultValue",
        "disabled",
        "readOnly",
        "required",
        "name",
        "form",
        "loopFocus",
      ],
      outputs: ["valueChange", "valueChanged"],
    },
  ],
  providers: [
    provideSxPart(),
    {
      provide: SEGMENTED_CONTROL,
      useFactory: () => inject(SegmentedControl).size,
    },
  ],
  host: {
    "data-slot": "segmented-control",
    "[attr.data-size]": "size()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <span
      kpSegmentedControlIndicator
      data-slot="segmented-control-indicator"
      [sx]="indicator"
    ></span>
    <ng-content />
  `,
})
class SegmentedControl {
  readonly size = input<SegmentedControlSize>("default")
  readonly sx = input<SxInput>()
  protected readonly indicator = segmentedControl.indicator
  protected readonly part = computed(() =>
    partSx([tabs.list, tabs.listDefault, segmentedControl.root], this.sx())
  )
}

/**
 * One choice: `<span kuiSegmentedControlItem value="list">`, on Kirana Primitives' item
 * (`KpSegmentedControlItem`), a radio whose `value` the control holds while it is chosen. It draws
 * the hidden native radio inside, which a form and a `<label for>` reach: the `id` is that input's
 * (Kirana Primitives' `kpId`), so the item gives its own element's `id` up.
 */
@Directive({
  selector: "[kuiSegmentedControlItem]",
  hostDirectives: [
    {
      directive: KpSegmentedControlItem,
      inputs: ["value", "disabled", "kpId: id"],
    },
  ],
  providers: [provideSxPart()],
  host: {
    "data-slot": "segmented-control-item",
    "[attr.data-size]": "size()",
    // The hidden radio's: Angular leaves the caller's static `id` on this element too.
    "[attr.id]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class SegmentedControlItem {
  readonly sx = input<SxInput>()
  protected readonly size =
    inject(SEGMENTED_CONTROL, { optional: true }) ?? (() => "default" as const)
  protected readonly part = computed(() =>
    partSx([tabs.trigger, segmentedControl.item], this.sx())
  )
}

export { SegmentedControl, SegmentedControlItem }
export type { SegmentedControlSize }
