/**
 * The labels provider for Angular. The parts read their words from the `LABELS_CONTEXT` token,
 * whose value outside any provider is the English defaults (`../labels.ts`). Give a whole app or a
 * component's subtree its own with `provideLabels(overrides)` in its `providers`, or a part of a
 * template with `<ng-container kuiLabelsProvider [labels]="overrides">`: either lays `overrides`
 * over the labels of the injector above it, string by string, and each part's own input still wins.
 */
import {
  Directive,
  InjectionToken,
  computed,
  inject,
  input,
  signal,
} from "@angular/core"
import type { Provider, Signal } from "@angular/core"

import { LABELS, withLabels } from "../labels"
import type { LabelOverrides, Labels } from "../labels"

/** The English defaults, as the signal a part reads outside any provider. */
const ENGLISH: Signal<Labels> = signal(LABELS).asReadonly()

/** Every component's labels, as a signal: the nearest provider's, else the English. */
export const LABELS_CONTEXT = new InjectionToken<Signal<Labels>>("kui labels", {
  providedIn: "root",
  factory: () => ENGLISH,
})

/**
 * The labels above the injector being made: its parent's, else the English. An app's own
 * `provideLabels` has no injector above it that knows the token, hence `optional`.
 */
function outerLabels(): Signal<Labels> {
  return inject(LABELS_CONTEXT, { skipSelf: true, optional: true }) ?? ENGLISH
}

/**
 * `overrides` over the labels of the injector above, for an app's or a component's `providers`:
 * `bootstrapApplication(App, { providers: [provideLabels({ dialog: { close: "Fermer" } })] })`.
 */
export function provideLabels(overrides: LabelOverrides): Provider {
  return {
    provide: LABELS_CONTEXT,
    useFactory: () => {
      const outer = outerLabels()
      return computed(() => withLabels(outer(), overrides))
    },
  }
}

/**
 * The labels provider in a template, drawing no element: `<ng-container kuiLabelsProvider
 * [labels]="{ dialog: { close: 'Fermer' } }">`. The parts inside follow `labels` as it changes.
 */
@Directive({
  selector: "[kuiLabelsProvider]",
  providers: [
    {
      provide: LABELS_CONTEXT,
      useFactory: () => inject(LabelsProvider).value,
    },
  ],
})
export class LabelsProvider {
  readonly labels = input.required<LabelOverrides>()
  readonly #outer = outerLabels()
  readonly value: Signal<Labels> = computed(() =>
    withLabels(this.#outer(), this.labels())
  )
}

/**
 * A component's labels, as a signal: `protected readonly labels = injectLabels("dialog")`, then
 * `labels().close` in the template. Called where `inject()` may be, as a field's initialiser.
 */
export function injectLabels<Component extends keyof Labels>(
  component: Component
): Signal<Labels[Component]> {
  const labels = inject(LABELS_CONTEXT)
  return computed(() => labels()[component])
}

export type { LabelOverrides, Labels }
