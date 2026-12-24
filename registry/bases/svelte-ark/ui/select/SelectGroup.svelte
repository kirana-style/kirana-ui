<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { SelectItemGroupProps } from "@ark-ui/svelte"

  import { SelectItemGroup } from "@ark-ui/svelte"

  import { select } from "../../../../styles/select.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: SelectItemGroupProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<SelectItemGroup
  {...asChild === undefined ? {} : { asChild }}
  data-slot="select-group"
  {...rest}
  sx={[select.group, className as Sx]}
>
  {@render children?.()}
</SelectItemGroup>
