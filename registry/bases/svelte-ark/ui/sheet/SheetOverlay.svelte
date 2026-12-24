<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { DialogBackdropProps } from "@ark-ui/svelte"

  import { DialogBackdrop } from "@ark-ui/svelte"

  import { sheet } from "../../../../styles/sheet.styles"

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
  data-slot="sheet-overlay"
  {...rest}
  sx={[sheet.overlay, className as Sx]}
/>
