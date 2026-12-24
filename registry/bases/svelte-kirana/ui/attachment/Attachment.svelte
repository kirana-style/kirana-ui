<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { attachment } from "../../../../styles/attachment.styles"

  let {
    state = "done",
    size = "default",
    orientation = "horizontal",
    class: className,
    children,
    ...rest
  }: {
    state?: "idle" | "uploading" | "processing" | "error" | "done" | undefined
    size?: "default" | "sm" | "xs" | undefined
    orientation?: "horizontal" | "vertical" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="attachment"
  data-state={state}
  data-size={size}
  data-orientation={orientation}
  {...rest}
  class={className}
  sx={attachment.root}
>
  {@render children?.()}
</div>
