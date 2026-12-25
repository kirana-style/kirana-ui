<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Menubar } from "bits-ui"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { menuRowBase } from "../../../../styles/menu.styles"
  import { menubar } from "../../../../styles/menubar.styles"

  // A row of its own, not DropdownMenu's: its check sits at the start. It stays open when chosen, as
  // Base UI's does, unless `closeOnSelect`.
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

<Menubar.RadioItem
  data-slot="menubar-radio-item"
  {value}
  {closeOnSelect}
  data-inset={inset || undefined}
  {...rest}
  sx={[menuRowBase, menubar.checkableRow, className as Sx]}
>
  {#snippet children({ checked })}
    <span sx={menubar.indicator}>
      {#if checked}
        <IconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      {/if}
    </span>
    {@render rowChildren?.()}
  {/snippet}
</Menubar.RadioItem>
