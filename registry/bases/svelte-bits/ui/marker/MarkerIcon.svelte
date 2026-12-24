<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { marker } from "../../../../styles/marker.styles"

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

<span
  data-slot="marker-icon"
  aria-hidden="true"
  {...rest}
  class={className}
  sx={marker.icon}
>
  {@render children?.()}
</span>
