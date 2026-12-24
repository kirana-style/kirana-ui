<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { untrack } from "svelte"

  import { trace } from "../../../../styles/trace.styles"
  import { CollapsibleContent } from "../collapsible"
  import { getKeepMounted } from "./keep-mounted"

  let {
    /** In the page while closed, `hidden`, as Base UI's panel with its `keepMounted`. */
    keepMounted = false,
    class: className,
    children,
    ...rest
  }: {
    keepMounted?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const keep = getKeepMounted()
  // Read once, as the root mounts from it.
  if (keep && untrack(() => keepMounted)) keep.value = true
</script>

<CollapsibleContent
  data-slot="trace-collapsible-content"
  {...rest}
  sx={[trace.content, trace.contentArk]}
>
  <div
    data-slot="trace-collapsible-content-inner"
    class={className}
    sx={trace.contentInner}
  >
    {@render children?.()}
  </div>
</CollapsibleContent>
