"use client"

/**
 * The labels provider for React: every component inside it reads its words from `labels`, over
 * those of any provider above it, and each part's own prop still wins. Without a provider the
 * parts read the English defaults (`labels.ts`).
 */
import { createContext, use, useMemo } from "react"
import type { ReactNode } from "react"

import { LABELS, withLabels } from "./labels"
import type { LabelOverrides, Labels } from "./labels"

const LabelsContext = createContext<Labels>(LABELS)

function LabelsProvider({
  labels,
  children,
}: {
  labels: LabelOverrides
  children?: ReactNode | undefined
}) {
  const outer = use(LabelsContext)
  const value = useMemo(() => withLabels(outer, labels), [outer, labels])
  return <LabelsContext value={value}>{children}</LabelsContext>
}

/** A component's labels: the nearest provider's, else the English defaults. */
function useLabels<Component extends keyof Labels>(
  component: Component
): Labels[Component] {
  return use(LabelsContext)[component]
}

export { LabelsProvider, useLabels }
export type { LabelOverrides, Labels }
