<script lang="ts">
  import type { Snippet } from "svelte"

  import { withLabels } from "../labels"
  import type { LabelOverrides } from "../labels"
  import { getLabels, setLabels } from "./labels-provider"

  /**
   * The labels provider for Svelte: every component inside reads its words from `labels`, over
   * those of any provider above it, and each part's own prop still wins. Without a provider the
   * parts read the English defaults.
   */
  let {
    labels,
    children,
  }: { labels: LabelOverrides; children?: Snippet | undefined } = $props()

  const outer = getLabels()
  const merged = $derived(withLabels(outer(), labels))
  setLabels(() => merged)
</script>

{@render children?.()}
