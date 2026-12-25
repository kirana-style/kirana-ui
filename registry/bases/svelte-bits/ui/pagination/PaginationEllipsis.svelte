<script lang="ts">
  import type { ClassValue } from "svelte/elements"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { pagination } from "../../../../styles/pagination.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    label,
    class: className,
    ...rest
  }: {
    /** The hidden text for the pages left out: "More pages". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("pagination")
</script>

<span
  aria-hidden="true"
  data-slot="pagination-ellipsis"
  {...rest}
  class={className}
  sx={pagination.ellipsis}
>
  <IconPlaceholder
    lucide="MoreHorizontalIcon"
    tabler="IconDots"
    hugeicons="MoreHorizontalCircle01Icon"
    phosphor="DotsThreeIcon"
    remixicon="RiMoreLine"
  />
  <span sx={visuallyHidden}>{label ?? labels().more}</span>
</span>
