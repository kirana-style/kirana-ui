<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ColorPicker } from "@kirana-ui/svelte/color-picker"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  /** A ghost icon Button that writes the colour in the next format: hex, then rgb, then hsl. */
  let {
    label,
    class: className,
    children,
    ...rest
  }: {
    /** Its hidden name while it draws its icon: "Change the format". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("colorPicker")
</script>

<ColorPicker.FormatTrigger data-slot="color-picker-format-trigger" {...rest}>
  {#snippet child({ props })}
    <Button {...props} variant="ghost" size="icon" sx={[className as Sx]}>
      {#if children}
        {@render children()}
      {:else}
        <IconPlaceholder
          lucide="ArrowLeftRightIcon"
          tabler="IconArrowsLeftRight"
          hugeicons="ArrowDataTransferHorizontalIcon"
          phosphor="ArrowsLeftRightIcon"
          remixicon="RiArrowLeftRightLine"
        />
        <span sx={visuallyHidden}>{label ?? labels().format}</span>
      {/if}
    </Button>
  {/snippet}
</ColorPicker.FormatTrigger>
