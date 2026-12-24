<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { alert } from "../../../../styles/alert.styles"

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

<div data-slot="alert-action" {...rest} class={className} sx={alert.action}>
  {@render children?.()}
</div>
