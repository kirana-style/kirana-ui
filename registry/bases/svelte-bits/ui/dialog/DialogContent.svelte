<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Dialog } from "bits-ui"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { dialog } from "../../../../styles/dialog.styles"
  import { modalMotion } from "../../../../styles/overlay.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { Button } from "../button"
  import DialogOverlay from "./DialogOverlay.svelte"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    showCloseButton = true,
    closeLabel,
    class: className,
    children,
    ...rest
  }: {
    showCloseButton?: boolean | undefined
    /** The close button's name, which a screen reader announces: "Close". */
    closeLabel?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("dialog")

  /** Bits' inline style without its `contain: layout style`, which Base UI's popup has not. */
  const withoutContain = (style: unknown) =>
    typeof style === "string"
      ? style.replace(/(^|;)\s*contain:[^;]*/g, "$1")
      : undefined
</script>

<!-- The popup in the page's portal beside its backdrop, as Base UI's: no positioner around it. -->
<Dialog.Portal>
  <DialogOverlay />
  <Dialog.Content
    data-slot="dialog-content"
    {...rest}
    sx={[modalMotion, dialog.content, className as Sx]}
  >
    {#snippet child({ props })}
      <div {...props} style={withoutContain(props.style)}>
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
                <span sx={visuallyHidden}>{closeLabel ?? labels().close}</span>
              </Button>
            {/snippet}
          </Dialog.Close>
        {/if}
      </div>
    {/snippet}
  </Dialog.Content>
</Dialog.Portal>
