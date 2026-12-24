<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "@kirana-ui/svelte/context-menu"

  import { propsFn } from "../../../../lib/svelte/as-child"
  import type { AsChild } from "../../../../lib/svelte/as-child"
  import {
    menuRowBase,
    menuRowDestructive,
    menuRowPadding,
  } from "../../../../styles/menu.styles"

  // `value`, which Ark's items take and their select events report, is accepted and not needed.
  let {
    value: _value,
    inset = false,
    variant = "default",
    asChild,
    class: className,
    children,
    ...rest
  }: {
    value?: string | undefined
    inset?: boolean | undefined
    variant?: "default" | "destructive" | undefined
    asChild?: AsChild<"div"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

{#if asChild}
  <ContextMenu.Item
    data-slot="context-menu-item"
    data-inset={inset || undefined}
    data-variant={variant}
    {...rest}
    sx={[
      menuRowBase,
      menuRowPadding,
      variant === "destructive" && menuRowDestructive,
      className as Sx,
    ]}
  >
    {#snippet child({ props })}
      {@render asChild(propsFn(props))}
    {/snippet}
  </ContextMenu.Item>
{:else}
  <ContextMenu.Item
    data-slot="context-menu-item"
    data-inset={inset || undefined}
    data-variant={variant}
    {...rest}
    sx={[
      menuRowBase,
      menuRowPadding,
      variant === "destructive" && menuRowDestructive,
      className as Sx,
    ]}
  >
    {@render children?.()}
  </ContextMenu.Item>
{/if}
