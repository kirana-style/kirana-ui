<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { codeBlock } from "../../../../styles/code-block.styles"

  let {
    variant = "default",
    class: className,
    children,
    ...rest
  }: {
    variant?: "default" | "added" | "removed" | "highlighted" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  /** An empty line still takes its row. */
  const NEWLINE = "\n"
</script>

<span
  data-slot="code-block-line"
  data-variant={variant}
  {...rest}
  class={className}
  sx={codeBlock.line}
>
  <span data-slot="code-block-line-content" sx={codeBlock.lineContent}>
    {#if children}{@render children()}{:else}{NEWLINE}{/if}
  </span>
</span>
