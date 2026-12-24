<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { DialogContent, DialogClose } from "@ui-sdk/svelte/dialog"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { Button } from "../button"
  import { modalMotion } from "../../../../styles/overlay.styles"
  import { dialog } from "../../../../styles/dialog.styles"
  import DialogOverlay from "./DialogOverlay.svelte"

  let {
    showCloseButton = true,
    class: className,
    children,
    ...rest
  }: {
    showCloseButton?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DialogOverlay />
<UisdkPart
  part={DialogContent}
  slotName="dialog-content"
  {...rest}
  sx={[modalMotion, dialog.content, className as Sx]}
>
  {@render children?.()}
  {#if showCloseButton}
    <UisdkPart part={DialogClose} slotName="dialog-close" tag="button">
      {#snippet asChild(props)}
        <Button {...props()} variant="ghost" size="icon-sm" sx={dialog.close}>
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
