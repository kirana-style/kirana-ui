<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { DialogClose } from "@ui-sdk/svelte/dialog"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { dialog } from "../../../../styles/dialog.styles"
  import { Button } from "../button"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    showCloseButton = false,
    closeLabel,
    class: className,
    children,
    ...rest
  }: {
    showCloseButton?: boolean | undefined
    /** The close button's text: "Close". */
    closeLabel?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("dialog")
</script>

<div data-slot="dialog-footer" {...rest} class={className} sx={dialog.footer}>
  {@render children?.()}
  {#if showCloseButton}
    <UisdkPart part={DialogClose} slotName="dialog-close" tag="button">
      {#snippet asChild(props)}
        <Button {...props()} variant="outline">
          {closeLabel ?? labels().close}
        </Button>
      {/snippet}
    </UisdkPart>
  {/if}
</div>
