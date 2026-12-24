<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Combobox } from "@kirana-ui/svelte/combobox"

  import { combobox } from "../../../../styles/combobox.styles"
  import { useCombobox } from "./context"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    /**
     * Each of the root's items and its place, as Base UI's list calls its children with each;
     * nothing when the root has no items.
     */
    // oxlint-disable-next-line no-explicit-any
    children?:
      | Snippet<[{ item: any; index: number } | Record<string, never>]>
      | undefined
    [attribute: string]: unknown
  } = $props()

  const context = useCombobox()
</script>

<!-- Kirana Primitives shows the items that match what is typed. A root given no items (one whose
  rows a virtualizer draws) has its children drawn once, as they are written. -->
<Combobox.List
  data-slot="combobox-list"
  {...rest}
  sx={[combobox.list, className as Sx]}
>
  {#if context.listed}
    {#each context.items as item, index (index)}
      {@render children?.({ item, index })}
    {/each}
  {:else}
    {@render children?.({})}
  {/if}
</Combobox.List>
