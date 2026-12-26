<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ColorPicker } from "@kirana-ui/svelte/color-picker"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  /** A ghost icon Button that picks a colour from the screen; hidden where the browser has no eye dropper. */
  let {
    label,
    class: className,
    children,
    ...rest
  }: {
    /** Its hidden name while it draws its icon: "Pick a colour from the screen". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("colorPicker")
</script>

<ColorPicker.EyeDropperTrigger data-slot="color-picker-eye-dropper" {...rest}>
  {#snippet child({ props })}
    <Button {...props} variant="ghost" size="icon" sx={[className as Sx]}>
      {#if children}
        {@render children()}
      {:else}
        <IconPlaceholder
          lucide="PipetteIcon"
          tabler="IconColorPicker"
          hugeicons="PipetteIcon"
          phosphor="EyedropperIcon"
          remixicon="RiDropperLine"
        />
        <span sx={visuallyHidden}>{label ?? labels().eyeDropper}</span>
      {/if}
    </Button>
  {/snippet}
</ColorPicker.EyeDropperTrigger>
