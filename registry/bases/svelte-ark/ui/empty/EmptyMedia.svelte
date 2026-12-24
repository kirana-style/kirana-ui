<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { empty } from "../../../../styles/empty.styles"

  let {
    variant = "default",
    class: className,
    children,
    ...rest
  }: {
    variant?: MediaVariants["variant"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  type MediaVariants = NonNullable<Parameters<typeof empty.media>[0]>
</script>

<div
  data-slot="empty-icon"
  data-variant={variant}
  {...rest}
  class={className}
  sx={empty.media({ variant })}
>
  {@render children?.()}
</div>
