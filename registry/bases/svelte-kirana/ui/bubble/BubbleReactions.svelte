<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { bubble } from "../../../../styles/bubble.styles"

  let {
    side = "bottom",
    align = "end",
    class: className,
    children,
    ...rest
  }: {
    side?: "top" | "bottom" | undefined
    align?: "start" | "end" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="bubble-reactions"
  data-align={align}
  data-side={side}
  {...rest}
  class={className}
  sx={bubble.reactions}
>
  {@render children?.()}
</div>
