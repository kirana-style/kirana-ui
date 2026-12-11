import { effect, untracked } from "@angular/core"
import type { InputSignalWithTransform } from "@angular/core"
import { SIGNAL } from "@angular/core/primitives/signals"

/**
 * Gives an input of a part the directive hosts (`hostDirectives`) a value of the hosting
 * directive's own: a default the caller did not bind (a tooltip's delay from its provider), or one
 * translated from the registry's API (a drawer's `swipeDirection` as ui-sdk's `side`). Angular sets
 * a host directive's input only from a binding in the template that uses the host, and has no API
 * for the hosting directive to give one, nor does ui-sdk's Angular adapter, so the value goes where
 * Angular puts a bound one: the input's signal node. Call it in an `effect` to follow a signal.
 */
export function setHostInput<T, W>(
  input: InputSignalWithTransform<T, W>,
  value: T
) {
  const node = input[SIGNAL]
  node.applyValueToInputSignal(node, value)
}

/**
 * `setHostInput` following a value the registry makes of its own inputs (Base UI's `checked` and
 * `indeterminate`, one input on ui-sdk), as a template's binding would. The write it returns is
 * the first, for `ngOnInit`, which Angular runs once the inputs are set and before the part reads
 * its own; the effect follows each change after. Call it in a field initializer.
 */
export function feedHostInput<T, W>(
  input: InputSignalWithTransform<T, W>,
  value: () => T
): () => void {
  const node = input[SIGNAL]
  const write = () => {
    const next = value()
    untracked(() => node.applyValueToInputSignal(node, next))
  }
  effect(write)
  return write
}
