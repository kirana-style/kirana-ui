<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { field } from "../../../../styles/field.styles"

  let {
    orientation = "vertical",
    class: className,
    children,
    ...rest
  }: {
    orientation?: "vertical" | "horizontal" | "responsive" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="field"
  role="group"
  data-orientation={orientation}
  {...rest}
  class={className}
  sx={field.root}
>
  {@render children?.()}
</div>
