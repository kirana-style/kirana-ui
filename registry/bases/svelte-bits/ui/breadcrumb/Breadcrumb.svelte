<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    label,
    class: className,
    children,
    ...rest
  }: {
    /** The navigation landmark's name, which a screen reader announces: "breadcrumb". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("breadcrumb")
</script>

<nav
  data-slot="breadcrumb"
  aria-label={label ?? labels().label}
  {...rest}
  class={className}
>
  {@render children?.()}
</nav>
