<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Menubar } from "@kirana-ui/svelte/menubar"

  import { menubar } from "../../../../styles/menubar.styles"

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

<Menubar data-slot="menubar" {...rest} sx={[menubar.root, className as Sx]}>
  {@render children?.()}
</Menubar>
