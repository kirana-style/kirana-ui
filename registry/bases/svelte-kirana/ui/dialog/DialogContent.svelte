<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Dialog } from "@kirana-ui/svelte/dialog"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { dialog } from "../../../../styles/dialog.styles"
  import { modalMotion } from "../../../../styles/overlay.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { Button } from "../button"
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

<!-- The popup in the page's portal beside its backdrop, as Base UI's: no positioner around it. -->
<Dialog.Portal>
  <DialogOverlay />
  <Dialog.Popup
    data-slot="dialog-content"
    {...rest}
    sx={[modalMotion, dialog.content, className as Sx]}
  >
    {#snippet child({ props })}
      <div {...props}>
        {@render children?.()}
        {#if showCloseButton}
          <Dialog.Close data-slot="dialog-close">
            {#snippet child({ props: close })}
              <Button
                {...close}
                variant="ghost"
                size="icon-sm"
                sx={dialog.close}
              >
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
          </Dialog.Close>
        {/if}
      </div>
    {/snippet}
  </Dialog.Popup>
</Dialog.Portal>
