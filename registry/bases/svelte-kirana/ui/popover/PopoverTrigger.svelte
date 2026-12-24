<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Popover } from "@kirana-ui/svelte/popover"

  import { propsFn } from "../../../../lib/svelte/as-child"
  import type { AsChild } from "../../../../lib/svelte/as-child"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: AsChild<"button"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

{#if asChild}
  <Popover.Trigger data-slot="popover-trigger" {...rest} sx={className as Sx}>
    {#snippet child({ props })}
      {@render asChild(propsFn({ type: "button", ...props }))}
    {/snippet}
  </Popover.Trigger>
{:else}
  <Popover.Trigger data-slot="popover-trigger" {...rest} sx={className as Sx}>
    {@render children?.()}
  </Popover.Trigger>
{/if}
