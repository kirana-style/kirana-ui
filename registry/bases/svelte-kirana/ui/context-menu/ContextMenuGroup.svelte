<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "@kirana-ui/svelte/context-menu"

  // A radio item inside it still finds the radio group around it, as Base UI's does.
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

<ContextMenu.Group
  data-slot="context-menu-group"
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</ContextMenu.Group>
