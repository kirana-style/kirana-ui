<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Tour } from "@kirana-ui/svelte/tour"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { dialog } from "../../../../styles/dialog.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  /** A ghost icon Button in the popup's corner that ends the tour. */
  let {
    label,
    class: className,
    children,
    ...rest
  }: {
    /** Its hidden name while it draws its cross, which a screen reader announces: "Close". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("tour")
</script>

<Tour.Close data-slot="tour-close" {...rest}>
  {#snippet child({ props })}
    <Button
      {...props}
      variant="ghost"
      size="icon-sm"
      sx={[dialog.close, className as Sx]}
    >
      {#if children}
        {@render children()}
      {:else}
        <IconPlaceholder
          lucide="XIcon"
          tabler="IconX"
          hugeicons="Cancel01Icon"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
        <span sx={visuallyHidden}>{label ?? labels().close}</span>
      {/if}
    </Button>
  {/snippet}
</Tour.Close>
