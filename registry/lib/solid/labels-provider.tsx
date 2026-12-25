/**
 * The labels provider for Solid: every component inside `<LabelsProvider labels={…}>` reads its
 * words from `labels`, over those of any provider above it, and each part's own prop still wins.
 * Without a provider the parts read the English defaults (`../labels.ts`).
 */
import { createContext, createMemo, useContext } from "solid-js"
import type { Accessor, JSX } from "solid-js"

import { LABELS, withLabels } from "../labels"
import type { LabelOverrides, Labels } from "../labels"

const LabelsContext = createContext<Accessor<Labels> | null>(null)

/** Every component's labels around a part, as an accessor: the English outside any provider. */
function useAllLabels(): Accessor<Labels> {
  return useContext(LabelsContext) ?? (() => LABELS)
}

function LabelsProvider(props: {
  labels: LabelOverrides
  children?: JSX.Element | undefined
}) {
  const outer = useAllLabels()
  const value = createMemo(() => withLabels(outer(), props.labels))
  return (
    <LabelsContext.Provider value={value}>
      {props.children}
    </LabelsContext.Provider>
  )
}

/** A component's labels, as an accessor: the nearest provider's, else the English defaults. */
function useLabels<Component extends keyof Labels>(
  component: Component
): Accessor<Labels[Component]> {
  const labels = useAllLabels()
  return () => labels()[component]
}

export { LabelsProvider, useLabels }
export type { LabelOverrides, Labels }
