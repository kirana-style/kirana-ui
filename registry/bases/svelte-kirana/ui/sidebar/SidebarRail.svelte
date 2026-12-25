<script lang="ts">
  import type { ClassValue } from "svelte/elements"

  import { sidebar } from "../../../../styles/sidebar.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { useSidebar } from "./context"

  let {
    label,
    class: className,
    ...rest
  }: {
    /** The rail's name and tooltip: "Toggle Sidebar". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const ctx = useSidebar()
  const labels = useLabels("sidebar")
  const name = $derived(label ?? labels().toggle)
</script>

<button
  data-sidebar="rail"
  data-slot="sidebar-rail"
  aria-label={name}
  tabindex="-1"
  title={name}
  {...rest}
  class={className}
  sx={sidebar.rail}
  onclick={ctx.toggleSidebar}
></button>
