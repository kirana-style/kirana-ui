<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { bubble } from "../../../../styles/bubble.styles"

  let {
    variant = "default",
    align = "start",
    class: className,
    children,
    ...rest
  }: {
    variant?:
      | "default"
      | "secondary"
      | "muted"
      | "tinted"
      | "outline"
      | "ghost"
      | "destructive"
      | undefined
    align?: "start" | "end" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="bubble"
  data-variant={variant}
  data-align={align}
  {...rest}
  class={className}
  sx={bubble.root}
>
  {@render children?.()}
</div>
