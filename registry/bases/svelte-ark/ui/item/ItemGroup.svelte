<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { item } from "../../../../styles/item.styles"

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

<div
  data-slot="item-group"
  role="list"
  {...rest}
  class={className}
  sx={item.group}
>
  {@render children?.()}
</div>
