<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { untrack } from "svelte"
  import type { Snippet } from "svelte"
  import { MenuCheckboxItem, MenuItemIndicator } from "@ark-ui/svelte"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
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
    defaultChecked = false,
    inset = false,
    checked = $bindable(null),
    closeOnSelect = false,
    onCheckedChange,
    class: className,
    children,
    ...rest
  }: {
    value?: string | undefined
    defaultChecked?: boolean | undefined
    inset?: boolean | undefined
    checked?: boolean | null | undefined
    closeOnSelect?: boolean | undefined
    onCheckedChange?: ((details: { checked: boolean }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // Read once, as Base UI reads a default.
  let own = $state(untrack(() => defaultChecked))
  // Ark names every item with `value`, which its select events report; one without it gets its own.
  const id = $props.id()
</script>

<MenuCheckboxItem
  data-slot="menubar-checkbox-item"
  {closeOnSelect}
  value={value ?? id}
  checked={checked ?? own}
  onCheckedChange={(next: boolean) => {
    own = next
    checked = next
    onCheckedChange?.({ checked: next })
  }}
  data-inset={inset || undefined}
  {...rest}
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
</MenuCheckboxItem>
