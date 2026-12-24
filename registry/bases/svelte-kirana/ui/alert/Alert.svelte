<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { alert } from "../../../../styles/alert.styles"

  let {
    variant = "default",
    class: className,
    children,
    ...rest
  }: {
    variant?: AlertVariants["variant"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  type AlertVariants = NonNullable<Parameters<typeof alert.root>[0]>
</script>

<div
  data-slot="alert"
  data-variant={variant}
  role="alert"
  {...rest}
  class={className}
  sx={[alert.scope, alert.root({ variant })]}
>
  {@render children?.()}
</div>
