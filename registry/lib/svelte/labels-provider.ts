/**
 * The labels provider for Svelte and what its parts read: `LabelsProvider` around a project's
 * components (`LabelsProvider.svelte`), and `useLabels(component)` in a part, an accessor of that
 * component's labels from the nearest provider, else the English defaults (`labels-context.ts`).
 */
export { default as LabelsProvider } from "./LabelsProvider.svelte"
export { getLabels, setLabels, useLabels } from "./labels-context"
export type { LabelOverrides, Labels } from "../labels"
