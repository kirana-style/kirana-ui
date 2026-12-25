<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Menubar } from "bits-ui"

  import { propsFn } from "../../../../lib/svelte/as-child"
  import type { AsChild } from "../../../../lib/svelte/as-child"
  import { menubar } from "../../../../styles/menubar.styles"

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
  <Menubar.Trigger
    data-slot="menubar-trigger"
    {...rest}
    sx={[menubar.trigger, className as Sx]}
  >
    {#snippet child({ props })}
      {@render asChild(propsFn({ type: "button", ...props }))}
    {/snippet}
  </Menubar.Trigger>
{:else}
  <Menubar.Trigger
    data-slot="menubar-trigger"
    {...rest}
    sx={[menubar.trigger, className as Sx]}
  >
    {@render children?.()}
  </Menubar.Trigger>
{/if}
