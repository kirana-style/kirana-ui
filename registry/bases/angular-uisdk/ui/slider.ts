import {
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from "@angular/core"
import type { OnInit } from "@angular/core"
import {
  Slider as UiSlider,
  SliderControl as UiSliderControl,
  SliderIndicator as UiSliderIndicator,
  SliderThumb as UiSliderThumb,
  SliderTrack as UiSliderTrack,
} from "@ui-sdk/angular/slider"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { feedHostInput } from "../../../lib/angular/host-input"
import { slider } from "../../../styles/slider.styles"

const list = (value: number | readonly number[]) =>
  Array.isArray(value) ? [...value] : [value as number]

/** A number or a list, the list as ui-sdk's own (not read-only). */
const writable = (value: number | readonly number[]) =>
  Array.isArray(value) ? [...value] : (value as number)

/**
 * A slider with one thumb or several: `<div kuiSlider [defaultValue]="[25, 50]" [max]="100">`, on
 * ui-sdk's slider (`uiSlider`): a control holding the track, its range and the thumbs, each thumb
 * holding its native range input (`role="slider"` and the keyboard come with it), the thumbs kept
 * inside the track at its ends, as Base UI's `thumbAlignment="edge"` places them (ui-sdk's
 * `thumbAlignment="edge"`). It takes Base UI's inputs: `value` or `defaultValue` (a number or a
 * list), `min`, `max`, `step`, `orientation`, `disabled`, and gives `valueChange` the list. ui-sdk
 * names the control `slider-control`, which shadcn/ui's markup leaves unnamed, and draws the
 * hidden input the form submits after the slider.
 */
@Component({
  selector: "[kuiSlider]",
  imports: [
    KeepSlot,
    UiSliderControl,
    UiSliderIndicator,
    UiSliderThumb,
    UiSliderTrack,
  ],
  providers: [provideSxPart()],
  hostDirectives: [UiSlider],
  host: {
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <div uiSliderControl [class]="styles.control">
      <div uiSliderTrack kuiSlot="slider-track" [class]="styles.track">
        <div
          uiSliderIndicator
          kuiSlot="slider-range"
          [class]="styles.range"
        ></div>
      </div>
      @for (thumb of thumbs(); track thumb) {
        <div
          uiSliderThumb
          kuiSlot="slider-thumb"
          [index]="thumb"
          [class]="styles.thumb"
        ></div>
      }
    </div>
  `,
})
class Slider implements OnInit {
  readonly value = input<number | readonly number[]>()
  readonly defaultValue = input<number | readonly number[]>()
  readonly min = input(0, { transform: numberAttribute })
  readonly max = input(100, { transform: numberAttribute })
  readonly step = input(1, { transform: numberAttribute })
  readonly orientation = input<"horizontal" | "vertical">("horizontal")
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  readonly valueChange = output<number[]>()

  private readonly root = inject(UiSlider)
  private readonly feeds = [
    feedHostInput(this.root.value, () => {
      const value = this.value()
      return value === undefined ? undefined : writable(value)
    }),
    feedHostInput(this.root.defaultValue, () => writable(this.initial())),
    feedHostInput(this.root.min, () => this.min()),
    feedHostInput(this.root.max, () => this.max()),
    feedHostInput(this.root.step, () => this.step()),
    feedHostInput(this.root.orientation, () => this.orientation()),
    feedHostInput(this.root.disabled, () => this.disabled()),
    feedHostInput(this.root.thumbAlignment, () => "edge" as const),
  ]

  constructor() {
    keepSlot("slider")
    // ui-sdk's value is a number for one thumb; the registry's change is always the list.
    this.root.valueChange.subscribe((value) =>
      this.valueChange.emit(list(value))
    )
  }

  ngOnInit() {
    for (const write of this.feeds) write()
  }

  protected readonly styles = {
    control: partSx(slider.control, undefined).class,
    track: partSx(slider.track, undefined).class,
    range: partSx(slider.range, undefined).class,
    thumb: partSx(slider.thumb, undefined).class,
  }
  protected readonly part = computed(() => partSx(slider.root, this.sx()))

  /** The caller's `defaultValue`, or upstream's `[min, max]`. */
  protected readonly initial = computed(
    () => this.defaultValue() ?? [this.min(), this.max()]
  )
  /**
   * A thumb per value of a list, as React's Slider draws them, and two for upstream's `[min, max]`
   * default. One for one number: ui-sdk moves a thumb past the values it has as a value of its
   * own, at the track's start, where upstream's second thumb shows the one value again. Each is
   * told which value it moves, which ui-sdk does not take from their order.
   */
  protected readonly thumbs = computed(() => {
    const given = this.value() ?? this.defaultValue()
    const count = Array.isArray(given)
      ? given.length
      : given === undefined
        ? 2
        : 1
    return Array.from({ length: count }, (_, index) => index)
  })
}

export { Slider }
