<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { ToggleRootProps } from "@ark-ui/svelte"

  import { ToggleRoot } from "@ark-ui/svelte"

  import { toggle, toggleScope } from "../../../../styles/toggle.styles"

  let {
    variant = "default",
    size = "default",
    asChild,
    class: className,
    children,
    ...rest
  }: {
    variant?: ToggleVariants["variant"] | undefined
    size?: ToggleVariants["size"] | undefined
    asChild?: ToggleRootProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  type ToggleVariants = NonNullable<Parameters<typeof toggle>[0]>
</script>

<ToggleRoot
  {...asChild === undefined ? {} : { asChild }}
  data-slot="toggle"
  {...rest}
  sx={[toggleScope.anchor, toggle({ variant, size }), className as Sx]}
>
  {@render children?.()}
</ToggleRoot>
