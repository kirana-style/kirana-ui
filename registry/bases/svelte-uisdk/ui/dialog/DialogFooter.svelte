<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { DialogClose } from "@ui-sdk/svelte/dialog"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { dialog } from "../../../../styles/dialog.styles"
  import { Button } from "../button"

  let {
    showCloseButton = false,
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

<div data-slot="dialog-footer" {...rest} class={className} sx={dialog.footer}>
  {@render children?.()}
  {#if showCloseButton}
    <UisdkPart part={DialogClose} slotName="dialog-close" tag="button">
      {#snippet asChild(props)}
        <Button {...props()} variant="outline">Close</Button>
      {/snippet}
    </UisdkPart>
  {/if}
</div>
