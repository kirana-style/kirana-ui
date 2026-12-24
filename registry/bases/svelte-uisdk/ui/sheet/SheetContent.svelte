<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { DialogContent, DialogClose } from "@ui-sdk/svelte/dialog"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { Button } from "../button"
  import { sheet } from "../../../../styles/sheet.styles"
  import SheetOverlay from "./SheetOverlay.svelte"

  let {
    side = "right",
    showCloseButton = true,
    class: className,
    children,
    ...rest
  }: {
    side?: "top" | "right" | "bottom" | "left" | undefined
    showCloseButton?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<SheetOverlay />
<UisdkPart
  part={DialogContent}
  slotName="sheet-content"
  data-side={side}
  {...rest}
  sx={[sheet.content, sheet.side[side], className as Sx]}
>
  {@render children?.()}
  {#if showCloseButton}
    <UisdkPart part={DialogClose} slotName="sheet-close" tag="button">
      {#snippet asChild(props)}
        <Button {...props()} variant="ghost" size="icon-sm" sx={sheet.close}>
          <IconPlaceholder
            lucide="XIcon"
            tabler="IconX"
            hugeicons="Cancel01Icon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
          />
          <span sx={visuallyHidden}>Close</span>
        </Button>
      {/snippet}
    </UisdkPart>
  {/if}
</UisdkPart>
