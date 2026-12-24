<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Drawer } from "@kirana-ui/svelte/drawer"

  import { drawer } from "../../../../styles/drawer.styles"

  // Bits UI's overlay writes Base UI's first frame and exit (`data-starting-style`,
  // `data-ending-style`), which the backdrop's motion reads.
  let {
    class: className,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Drawer.Backdrop
  data-slot="drawer-overlay"
  {...rest}
  sx={[drawer.overlay, className as Sx]}
/>
