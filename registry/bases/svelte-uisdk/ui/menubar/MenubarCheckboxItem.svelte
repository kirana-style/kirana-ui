<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MenuCheckboxItem, MenuItemIndicator } from "@ui-sdk/svelte/menu"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { menuRowBase } from "../../../../styles/menu.styles"
  import { menubar } from "../../../../styles/menubar.styles"

  /**
   * A row of its own, not DropdownMenu's: its check sits at the start. `bind:checked` (or `checked`
   * with `onCheckedChange`, which gets `{ checked }`, as Svelte's other parts report), or
   * `defaultChecked` for an item that keeps its own, as Base UI's. It stays open when chosen, as Base
   * UI's does, unless `closeOnSelect`.
   */
  let {
    value,
    checked = $bindable(),
    onCheckedChange,
    inset,
    closeOnSelect = false,
    class: className,
    children,
    ...rest
  }: {
    value?: string | undefined
    checked?: boolean | undefined
    defaultChecked?: boolean | undefined
    onCheckedChange?: ((details: { checked: boolean }) => void) | undefined
    inset?: boolean | undefined
    closeOnSelect?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // Base UI's item needs no value; ui-sdk's names it within the menu.
  const id = $props.id()
</script>

<UisdkPart
  part={MenuCheckboxItem}
  slotName="menubar-checkbox-item"
  tag="div"
  {closeOnSelect}
  value={value ?? id}
  {checked}
  data-inset={inset || undefined}
  {...rest}
  onCheckedChange={(next: boolean) => {
    checked = next
    onCheckedChange?.({ checked: next })
  }}
  sx={[menuRowBase, menubar.checkableRow, menubar.checkboxRow, className as Sx]}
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
