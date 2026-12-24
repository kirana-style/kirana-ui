<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Drawer } from "@kirana-ui/svelte/drawer"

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

<Drawer.Trigger data-slot="drawer-trigger" {...rest} sx={className as Sx}>
  {#snippet child({ props })}
    {#if asChild}
      {@render asChild(propsFn({ type: "button", ...props }))}
    {:else}
      <button type="button" {...props}>
        {@render children?.()}
      </button>
    {/if}
  {/snippet}
</Drawer.Trigger>
