<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { aspectRatio } from "../../../../styles/aspect-ratio.styles"

  let {
    ratio,
    class: className,
    children,
    ...rest
  }: {
    ratio: number
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="aspect-ratio"
  style:--ratio={ratio}
  {...rest}
  class={className}
  sx={aspectRatio}
>
  {@render children?.()}
</div>
