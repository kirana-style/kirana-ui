<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Separator } from "@kirana-ui/svelte/separator"

  import { separator } from "../../../../styles/separator.styles"

  /** Kirana Primitives' separator, which writes its `role`, `aria-orientation` and `data-orientation`. */
  let {
    orientation = "horizontal",
    class: className,
    ...rest
  }: {
    orientation?: "horizontal" | "vertical" | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Separator
  data-slot="separator"
  {orientation}
  {...rest}
  sx={[separator, className as Sx]}
/>
