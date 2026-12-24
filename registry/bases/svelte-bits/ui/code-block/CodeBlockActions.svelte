<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { codeBlock } from "../../../../styles/code-block.styles"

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

<div
  data-slot="code-block-actions"
  {...rest}
  class={className}
  sx={codeBlock.actions}
>
  {@render children?.()}
</div>
