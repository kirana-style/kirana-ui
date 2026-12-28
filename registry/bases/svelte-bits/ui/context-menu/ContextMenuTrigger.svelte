<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "bits-ui"

  import { contextMenu } from "../../../../styles/context-menu.styles"

  // Bits UI gives its trigger `tabindex="-1"`, so the press that opens the menu focuses the whole
  // region, and Bits gives the focus back to it when the menu closes, whatever had it before. A
  // region is not a control: without the attribute the press moves the focus as it does on any
  // text, as on Base UI's trigger, and Bits gives it back to whatever had it as the menu opened, a
  // control inside the region included. `null` removes the attribute, where `undefined` leaves
  // Bits' own.
  let {
    tabindex = null,
    class: className,
    children,
    ...rest
  }: {
    tabindex?: number | null | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<!-- A div, as Base UI's trigger: a region, not a button. -->
<ContextMenu.Trigger
  data-slot="context-menu-trigger"
  {tabindex}
  {...rest}
  sx={[contextMenu.trigger, className as Sx]}
>
  {@render children?.()}
</ContextMenu.Trigger>
