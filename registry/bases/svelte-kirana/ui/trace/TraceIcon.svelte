<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { trace } from "../../../../styles/trace.styles"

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
  data-slot="trace-icon"
  aria-hidden="true"
  {...rest}
  class={className}
  sx={trace.icon}
>
  {@render children?.()}
</span>
