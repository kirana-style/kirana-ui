<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Select } from "@kirana-ui/svelte/select"

  import { menuLabel } from "../../../../styles/menu.styles"
  import { select } from "../../../../styles/select.styles"

  // The group's label: inside its group, as Base UI's label must be.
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

<Select.GroupLabel
  data-slot="select-label"
  {...rest}
  sx={[menuLabel, select.label, className as Sx]}
>
  {@render children?.()}
</Select.GroupLabel>
