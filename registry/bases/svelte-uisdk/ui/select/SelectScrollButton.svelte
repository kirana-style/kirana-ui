<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import {
    SelectScrollDownArrow,
    SelectScrollUpArrow,
  } from "@ui-sdk/svelte/select"

  /**
   * Base UI's `ScrollUpArrow` and `ScrollDownArrow`, as ui-sdk's arrows: at the popup's top or
   * bottom while the list can scroll that way (ui-sdk hides it otherwise), scrolling it while the
   * pointer rests on it. `SelectContent` mounts one per direction.
   */

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { select } from "../../../../styles/select.styles"

  let {
    direction,
    class: className,
    ...rest
  }: {
    direction: "up" | "down"
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={direction === "up" ? SelectScrollUpArrow : SelectScrollDownArrow}
  slotName={
    direction === "up" ? "select-scroll-up-button" : "select-scroll-down-button"
  }
  tag="div"
  {...rest}
  sx={[
    select.scrollButton,
    direction === "up" ? select.scrollUp : select.scrollDown,
    className as Sx,
  ]}
>
  {#if direction === "up"}
    <IconPlaceholder
      lucide="ChevronUpIcon"
      tabler="IconChevronUp"
      hugeicons="ArrowUp01Icon"
      phosphor="CaretUpIcon"
      remixicon="RiArrowUpSLine"
    />
  {:else}
    <IconPlaceholder
      lucide="ChevronDownIcon"
      tabler="IconChevronDown"
      hugeicons="ArrowDown01Icon"
      phosphor="CaretDownIcon"
      remixicon="RiArrowDownSLine"
    />
  {/if}
</UisdkPart>
