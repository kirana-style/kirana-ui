<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { AlertDialogContent } from "@ui-sdk/svelte/alert-dialog"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { modalMotion } from "../../../../styles/overlay.styles"
  import { alertDialog } from "../../../../styles/alert-dialog.styles"
  import AlertDialogOverlay from "./AlertDialogOverlay.svelte"

  let {
    size = "default",
    class: className,
    children,
    ...rest
  }: {
    size?: "default" | "sm" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<AlertDialogOverlay />
<UisdkPart
  part={AlertDialogContent}
  slotName="alert-dialog-content"
  data-size={size}
  {...rest}
  sx={[modalMotion, alertDialog.content, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
