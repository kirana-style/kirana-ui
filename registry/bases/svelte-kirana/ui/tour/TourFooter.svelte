<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { tour } from "../../../../styles/tour.styles"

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

<div data-slot="tour-footer" {...rest} class={className} sx={tour.footer}>
  {@render children?.()}
</div>
