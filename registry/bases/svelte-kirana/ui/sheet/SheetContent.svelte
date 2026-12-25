<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Dialog } from "@kirana-ui/svelte/dialog"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { sheet } from "../../../../styles/sheet.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { Button } from "../button"
  import SheetOverlay from "./SheetOverlay.svelte"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    side = "right",
    showCloseButton = true,
    closeLabel,
    class: className,
    children,
    ...rest
  }: {
    side?: "top" | "right" | "bottom" | "left" | undefined
    showCloseButton?: boolean | undefined
    /** The close button's name, which a screen reader announces: "Close". */
    closeLabel?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("sheet")
</script>

<!-- The popup in the page's portal beside its backdrop, as Base UI's: no positioner around it. -->
<Dialog.Portal>
  <SheetOverlay />
  <Dialog.Popup
    data-slot="sheet-content"
    data-side={side}
    {...rest}
    sx={[sheet.content, sheet.side[side], className as Sx]}
  >
    {#snippet child({ props })}
      <div {...props}>
        {@render children?.()}
        {#if showCloseButton}
          <Dialog.Close data-slot="sheet-close">
            {#snippet child({ props: close })}
              <Button
                {...close}
                variant="ghost"
                size="icon-sm"
                sx={sheet.close}
              >
                <IconPlaceholder
                  lucide="XIcon"
                  tabler="IconX"
                  hugeicons="Cancel01Icon"
                  phosphor="XIcon"
                  remixicon="RiCloseLine"
                />
                <span sx={visuallyHidden}>{closeLabel ?? labels().close}</span>
              </Button>
            {/snippet}
          </Dialog.Close>
        {/if}
      </div>
    {/snippet}
  </Dialog.Popup>
</Dialog.Portal>
