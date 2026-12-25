/**
 * The labels provider for Vue: every component inside `<LabelsProvider :labels="…">` reads its
 * words from `labels`, over those of any provider above it, and each part's own prop still wins.
 * Without a provider the parts read the English defaults (`../labels.ts`).
 */
import { computed, defineComponent, inject, provide } from "vue"
import type { ComputedRef, InjectionKey, PropType } from "vue"

import { LABELS, withLabels } from "../labels"
import type { LabelOverrides, Labels } from "../labels"

const LABELS_KEY: InjectionKey<ComputedRef<Labels>> = Symbol("labels")

/** The strings the parts inside read, laid over the nearest provider's string by string. */
const LabelsProvider = defineComponent({
  name: "LabelsProvider",
  props: {
    labels: { type: Object as PropType<LabelOverrides>, required: true },
  },
  setup(props, { slots }) {
    const outer = inject(LABELS_KEY, undefined)
    provide(
      LABELS_KEY,
      computed(() => withLabels(outer?.value ?? LABELS, props.labels))
    )
    return () => slots.default?.()
  },
})

/**
 * A component's labels: the nearest provider's, else the English defaults. It is a computed ref,
 * which a template reads as it is (`labels.close`) and a script through `.value`.
 */
function useLabels<Component extends keyof Labels>(
  component: Component
): ComputedRef<Labels[Component]> {
  const labels = inject(LABELS_KEY, undefined)
  return computed(() => (labels?.value ?? LABELS)[component])
}

export { LabelsProvider, useLabels }
export type { LabelOverrides, Labels }
