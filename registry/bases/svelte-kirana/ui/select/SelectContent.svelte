<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { Side } from "@kirana-ui/svelte"
  import { Select } from "@kirana-ui/svelte/select"

  import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
  import { popupMotion } from "../../../../styles/overlay.styles"
  import { select } from "../../../../styles/select.styles"
  import SelectScrollButton from "./SelectScrollButton.svelte"

  let {
    side = "bottom",
    sideOffset = 4,
    align = "center",
    alignOffset = 0,
    alignItemWithTrigger = true,
    class: className,
    children,
    ...rest
  }: {
    side?: Side | undefined
    sideOffset?: number | undefined
    align?: "start" | "center" | "end" | undefined
    alignOffset?: number | undefined
    alignItemWithTrigger?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Select.Portal>
  <Select.Positioner
    {side}
    {sideOffset}
    {align}
    {alignOffset}
    {alignItemWithTrigger}
    sx={menuPositioner}
  >
    <Select.Popup
      data-slot="select-content"
      data-align-trigger={String(alignItemWithTrigger)}
      {...rest}
      sx={[
        popupMotion,
        menuSurface,
        select.content,
        select.popover,
        className as Sx,
      ]}
    >
      <SelectScrollButton direction="up" />
      <!-- The list scrolls, not the popup, whose scroll buttons and edges then stay where they are. -->
      <Select.List sx={select.list}>
        {@render children?.()}
      </Select.List>
      <SelectScrollButton direction="down" />
    </Select.Popup>
  </Select.Positioner>
</Select.Portal>
