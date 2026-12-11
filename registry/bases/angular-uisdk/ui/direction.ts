import { Directive, computed, inject, input } from "@angular/core"
import type { Signal } from "@angular/core"

type TextDirection = "ltr" | "rtl"

/**
 * The reading direction for every part inside: `<ng-container kuiDirectionProvider
 * [direction]="dir()">`, drawing no element, as Base UI's `DirectionProvider`. ui-sdk has no part
 * for it: its parts read the direction the element is laid out in (the `dir` written on it or
 * around it), so the provider only answers `useDirection()` for the parts and examples that ask.
 */
@Directive({ selector: "[kuiDirectionProvider]" })
class DirectionProvider {
  readonly direction = input<TextDirection>("ltr")
}

const LTR = computed<TextDirection>(() => "ltr")

/** The direction the nearest `DirectionProvider` gives, `ltr` outside one. */
function useDirection(): Signal<TextDirection> {
  return inject(DirectionProvider, { optional: true })?.direction ?? LTR
}

export { DirectionProvider, useDirection }
