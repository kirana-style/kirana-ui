<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { attachment } from "../../../../styles/attachment.styles"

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

<span
  data-slot="attachment-title"
  {...rest}
  class={className}
  sx={[attachment.title, attachment.titleWorking]}
>
  {@render children?.()}
</span>
