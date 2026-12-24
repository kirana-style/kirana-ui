<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { SelectItemGroupLabelProps } from "@ark-ui/svelte"

  import { SelectItemGroupLabel } from "@ark-ui/svelte"

  import { menuLabel } from "../../../../styles/menu.styles"
  import { select } from "../../../../styles/select.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: SelectItemGroupLabelProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<SelectItemGroupLabel
  {...asChild === undefined ? {} : { asChild }}
  data-slot="select-label"
  {...rest}
  sx={[menuLabel, select.label, className as Sx]}
>
  {@render children?.()}
</SelectItemGroupLabel>
