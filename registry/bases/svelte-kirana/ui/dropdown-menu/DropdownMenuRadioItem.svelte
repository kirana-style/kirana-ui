<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Menu } from "@kirana-ui/svelte/menu"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import {
    menuCheckableRowPadding,
    menuIndicator,
    menuRowBase,
  } from "../../../../styles/menu.styles"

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

<Menu.RadioItem
  data-slot="dropdown-menu-radio-item"
  {value}
  closeOnClick={closeOnSelect}
  data-inset={inset || undefined}
  {...rest}
  sx={[menuRowBase, menuCheckableRowPadding, className as Sx]}
>
  <span data-slot="dropdown-menu-radio-item-indicator" sx={menuIndicator}>
    <Menu.RadioItemIndicator>
      <IconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
      />
    </Menu.RadioItemIndicator>
  </span>
  {@render rowChildren?.()}
</Menu.RadioItem>
