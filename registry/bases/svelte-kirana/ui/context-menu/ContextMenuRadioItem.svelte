<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "@kirana-ui/svelte/context-menu"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import {
    menuCheckableRowPadding,
    menuRowBase,
  } from "../../../../styles/menu.styles"
  import { contextMenu } from "../../../../styles/context-menu.styles"

  // It stays open when chosen, as Base UI's does, unless `closeOnSelect`.
  let {
    value,
    inset = false,
    closeOnSelect = false,
    class: className,
    children: rowChildren,
    ...rest
  }: {
    value: string
    inset?: boolean | undefined
    closeOnSelect?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<ContextMenu.RadioItem
  data-slot="context-menu-radio-item"
  {value}
  closeOnClick={closeOnSelect}
  data-inset={inset || undefined}
  {...rest}
  sx={[
    menuRowBase,
    menuCheckableRowPadding,
    contextMenu.checkableRow,
    className as Sx,
  ]}
>
  <span sx={contextMenu.indicator}>
    <ContextMenu.RadioItemIndicator>
      <IconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
      />
    </ContextMenu.RadioItemIndicator>
  </span>
  {@render rowChildren?.()}
</ContextMenu.RadioItem>
