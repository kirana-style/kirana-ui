<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  // Ark's Svelte package exports these Dialog parts only as `Dialog.*`.
  import { Dialog } from "@ark-ui/svelte"

  import { alertDialog } from "../../../../styles/alert-dialog.styles"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Dialog.Title
  data-slot="alert-dialog-title"
  {...rest}
  sx={[alertDialog.title, className as Sx]}
>
  {@render children?.()}
</Dialog.Title>
