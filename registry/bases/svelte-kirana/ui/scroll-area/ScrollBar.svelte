<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { ScrollArea } from "@kirana-ui/svelte/scroll-area"

  import { scrollArea } from "../../../../styles/scroll-area.styles"

  let {
    orientation = "vertical",
    class: className,
    ...rest
  }: {
    orientation?: "vertical" | "horizontal" | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<ScrollArea.Scrollbar
  data-slot="scroll-area-scrollbar"
  data-orientation={orientation}
  {orientation}
  {...rest}
  sx={[scrollArea.scrollbar, className as Sx]}
>
  <ScrollArea.Thumb data-slot="scroll-area-thumb" sx={scrollArea.thumb} />
</ScrollArea.Scrollbar>
