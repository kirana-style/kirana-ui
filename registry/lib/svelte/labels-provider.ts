/**
 * The labels a Svelte part reads, from the nearest `LabelsProvider` (`LabelsProvider.svelte`), else
 * the English defaults (`../labels.ts`). The context holds an accessor, so a part that reads it in
 * its markup or a `$derived` follows the provider's `labels` as they change.
 */
import { getContext, setContext } from "svelte"

import { LABELS } from "../labels"
import type { LabelOverrides, Labels } from "../labels"

const LABELS_KEY = Symbol("labels")

/** Every component's labels around a part, as an accessor: the English outside any provider. */
export function getLabels(): () => Labels {
  return getContext<(() => Labels) | undefined>(LABELS_KEY) ?? (() => LABELS)
}

/** Gives the parts inside the component calling it `labels`, an accessor of every component's. */
export function setLabels(labels: () => Labels) {
  setContext(LABELS_KEY, labels)
}

/**
 * A component's labels, as an accessor: `const labels = useLabels("dialog")`, then
 * `labels().close` in the markup.
 */
export function useLabels<Component extends keyof Labels>(
  component: Component
): () => Labels[Component] {
  const labels = getLabels()
  return () => labels()[component]
}

export type { LabelOverrides, Labels }
