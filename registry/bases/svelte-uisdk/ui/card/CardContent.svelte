<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { card } from "../../../../styles/card.styles"

  let {
    class: className,
    children,
    ...rest
  }: Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
  } = $props()
</script>

<div data-slot="card-content" {...rest} class={className} sx={card.content}>
  {@render children?.()}
</div>
