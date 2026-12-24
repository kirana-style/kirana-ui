<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { HoverCard } from "@kirana-ui/svelte/hover-card"

  import { propsFn } from "../../../../lib/svelte/as-child"
  import type { AsChild } from "../../../../lib/svelte/as-child"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: AsChild<"a"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

{#if asChild}
  <HoverCard.Trigger
    data-slot="hover-card-trigger"
    {...rest}
    sx={className as Sx}
  >
    {#snippet child({ props })}
      {@render asChild(propsFn(props))}
    {/snippet}
  </HoverCard.Trigger>
{:else}
  <HoverCard.Trigger
    data-slot="hover-card-trigger"
    {...rest}
    sx={className as Sx}
  >
    {@render children?.()}
  </HoverCard.Trigger>
{/if}
