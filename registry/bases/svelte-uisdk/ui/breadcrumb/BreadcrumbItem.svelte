<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { breadcrumb } from "../../../../styles/breadcrumb.styles"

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

<li
  data-slot="breadcrumb-item"
  {...rest}
  class={className}
  sx={breadcrumb.item}
>
  {@render children?.()}
</li>
