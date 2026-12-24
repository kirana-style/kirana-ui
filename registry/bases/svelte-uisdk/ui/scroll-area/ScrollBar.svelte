<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import {
    ScrollAreaScrollbar,
    ScrollAreaThumb,
  } from "@ui-sdk/svelte/scroll-area"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { scrollArea } from "../../../../styles/scroll-area.styles"

  let {
    orientation = "vertical",
    class: className,
    children: _children,
    ...rest
  }: {
    orientation?: "vertical" | "horizontal" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={ScrollAreaScrollbar}
  slotName="scroll-area-scrollbar"
  tag="div"
  {orientation}
  data-orientation={orientation}
  {...rest}
  sx={[scrollArea.scrollbar, className as Sx]}
>
  <UisdkPart
    part={ScrollAreaThumb}
    slotName="scroll-area-thumb"
    tag="div"
    sx={scrollArea.thumb}
  />
</UisdkPart>
