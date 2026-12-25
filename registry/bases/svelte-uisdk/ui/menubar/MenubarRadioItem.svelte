<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MenuItemIndicator, MenuRadioItem } from "@ui-sdk/svelte/menu"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { menuRowBase } from "../../../../styles/menu.styles"
  import { menubar } from "../../../../styles/menubar.styles"

  // A row of its own, not DropdownMenu's: its check sits at the start. It stays open when chosen, as
  // Base UI's does, unless `closeOnSelect`.
  let {
    value,
    inset,
    closeOnSelect = false,
    class: className,
    children,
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

<UisdkPart
  part={MenuRadioItem}
  slotName="menubar-radio-item"
  tag="div"
  {closeOnSelect}
  {value}
  data-inset={inset || undefined}
  {...rest}
  sx={[menuRowBase, menubar.checkableRow, className as Sx]}
>
  <span sx={menubar.indicator}>
    <MenuItemIndicator>
      <IconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
      />
    </MenuItemIndicator>
  </span>
  {@render children?.()}
</UisdkPart>
