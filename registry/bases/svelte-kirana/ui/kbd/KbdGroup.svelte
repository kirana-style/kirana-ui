<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { kbd } from "../../../../styles/kbd.styles"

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

<kbd data-slot="kbd-group" {...rest} class={className} sx={kbd.group}>
  {@render children?.()}
</kbd>
