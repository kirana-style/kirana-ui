<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements"

  import { skeleton } from "../../../../styles/skeleton.styles"

  let {
    class: className,
    ...rest
  }: Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
    class?: string | undefined
  } = $props()
</script>

<div data-slot="skeleton" {...rest} class={className} sx={skeleton}></div>
