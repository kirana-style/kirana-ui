<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { pagination } from "../../../../styles/pagination.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    label,
    class: className,
    children,
    ...rest
  }: {
    /** The navigation landmark's name, which a screen reader announces: "pagination". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("pagination")
</script>

<nav
  role="navigation"
  aria-label={label ?? labels().label}
  data-slot="pagination"
  {...rest}
  class={className}
  sx={pagination.root}
>
  {@render children?.()}
</nav>
