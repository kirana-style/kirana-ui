<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { SelectContent, SelectList } from "@ui-sdk/svelte/select"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
  import { popupMotion } from "../../../../styles/overlay.styles"
  import { select } from "../../../../styles/select.styles"
  import SelectScrollButton from "./SelectScrollButton.svelte"

  /**
   * The list. ui-sdk's content places itself (no positioner: its styles join the content's). Base
   * UI's `alignItemWithTrigger`, which opens the list with its chosen item over the trigger, is not
   * passed on: it opens beside the trigger, with the popup's motion (`data-align-trigger="false"`).
   */
  let {
    side = "bottom",
    sideOffset = 4,
    align = "center",
    alignOffset = 0,
    alignItemWithTrigger: _alignItemWithTrigger,
    class: className,
    children,
    ...rest
  }: {
    // Declared here, not imported: Vue resolves an imported props type through TypeScript's
    // JavaScript API, which TypeScript 7 does not have.
    side?:
      | "top"
      | "right"
      | "bottom"
      | "left"
      | "inline-start"
      | "inline-end"
      | undefined
    sideOffset?: number | undefined
    align?: "start" | "center" | "end" | undefined
    alignOffset?: number | undefined
    alignItemWithTrigger?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={SelectContent}
  slotName="select-content"
  tag="div"
  data-align-trigger={false}
  {side}
  {sideOffset}
  {align}
  {alignOffset}
  {...rest}
  sx={[
    menuPositioner,
    popupMotion,
    menuSurface,
    select.content,
    select.popover,
    className as Sx,
  ]}
>
  <SelectScrollButton direction="up" />
  <!-- ui-sdk's list part: the list box inside the popup, as Base UI's List is. It scrolls, not the popup, so the scroll arrows and the popup's edges stay where they are. -->
  <UisdkPart
    part={SelectList}
    slotName="select-list"
    tag="div"
    sx={select.list}
  >
    {@render children?.()}
  </UisdkPart>
  <SelectScrollButton direction="down" />
</UisdkPart>
