<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import type { button } from "../../../../styles/button.styles"
  import { Button } from "../button"

  let {
    variant = "ghost",
    size = "icon-xs",
    class: className,
    children,
    ...rest
  }: {
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>
</script>

<Button
  data-slot="attachment-action"
  {variant}
  {size}
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</Button>
