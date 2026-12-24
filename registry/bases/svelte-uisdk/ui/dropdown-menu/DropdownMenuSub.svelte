<script lang="ts">
  import type { Snippet } from "svelte"
  import { MenuSub } from "@ui-sdk/svelte/menu"

  let {
    children,
    ...rest
  }: {
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<MenuSub {...rest}>
  {@render children?.()}
</MenuSub>
