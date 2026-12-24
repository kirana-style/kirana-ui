<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { DialogBackdropProps } from "@ark-ui/svelte"

  import { DialogBackdrop } from "@ark-ui/svelte"

  import { alertDialog } from "../../../../styles/alert-dialog.styles"
  import { backdropMotion } from "../../../../styles/overlay.styles"

  let {
    asChild,
    class: className,
    ...rest
  }: {
    asChild?: DialogBackdropProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DialogBackdrop
  {...asChild === undefined ? {} : { asChild }}
  data-slot="alert-dialog-overlay"
  {...rest}
  sx={[backdropMotion, alertDialog.overlay, className as Sx]}
/>
