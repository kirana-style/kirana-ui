import { Component, Directive, computed, input } from "@angular/core"
import {
  Progress as UiProgress,
  ProgressIndicator as UiProgressIndicator,
  ProgressLabel as UiProgressLabel,
  ProgressTrack as UiProgressTrack,
  ProgressValue as UiProgressValue,
} from "@ui-sdk/angular/progress"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { progress } from "../../../styles/progress.styles"

/**
 * A progress bar: `<div kuiProgress [value]="60">`, on ui-sdk's progress (`uiProgress`), which
 * writes `role="progressbar"`, its `aria-value*` and `data-progressing`, `data-complete` and
 * `data-indeterminate`: its `value`, `min` and `max` are ui-sdk's. Its content (a label, a value)
 * comes first, then the track and indicator it draws, as React's; the indicator's width is the
 * value's share of the range, which ui-sdk writes on it.
 */
@Component({
  selector: "[kuiProgress]",
  imports: [KeepSlot, SxDirective, UiProgressIndicator, UiProgressTrack],
  hostDirectives: [{ directive: UiProgress, inputs: ["value", "min", "max"] }],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `
    <ng-content />
    <div uiProgressTrack kuiSlot="progress-track" [sx]="track">
      <div
        uiProgressIndicator
        kuiSlot="progress-indicator"
        [sx]="indicator"
      ></div>
    </div>
  `,
})
class Progress {
  readonly sx = input<SxInput>()
  protected readonly track = progress.track
  protected readonly indicator = progress.indicator
  protected readonly part = computed(() => partSx(progress.root, this.sx()))

  constructor() {
    keepSlot("progress")
  }
}

/** Its label, which names the bar (`aria-labelledby`). */
@Directive({
  selector: "span[kuiProgressLabel]",
  hostDirectives: [UiProgressLabel],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ProgressLabel {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(progress.label, this.sx()))

  constructor() {
    keepSlot("progress-label")
  }
}

/**
 * Its value as text (`60%`), which ui-sdk's part (`uiProgressValue`) writes as the element's text
 * while it has no content of its own.
 */
@Directive({
  selector: "span[kuiProgressValue]",
  hostDirectives: [UiProgressValue],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ProgressValue {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(progress.value, this.sx()))

  constructor() {
    keepSlot("progress-value")
  }
}

export { Progress, ProgressLabel, ProgressValue }
