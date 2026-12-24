<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "bits-ui"

  import { menuLabel, menuLabelWeight } from "../../../../styles/menu.styles"

  // Bits' group heading: inside its group, as Base UI's label must be.
  let {
    inset = false,
    class: className,
    children,
    ...rest
  }: {
    inset?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<ContextMenu.GroupHeading
  data-slot="context-menu-label"
  data-inset={inset || undefined}
  {...rest}
  sx={[menuLabel, menuLabelWeight, className as Sx]}
>
  {@render children?.()}
</ContextMenu.GroupHeading>
