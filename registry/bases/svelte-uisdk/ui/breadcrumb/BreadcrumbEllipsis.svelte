<script lang="ts">
  import type { ClassValue } from "svelte/elements"

  import { breadcrumb } from "../../../../styles/breadcrumb.styles"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    label,
    class: className,
    ...rest
  }: {
    /** The hidden text for the pages left out: "More". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("breadcrumb")
</script>

<span
  data-slot="breadcrumb-ellipsis"
  role="presentation"
  aria-hidden="true"
  {...rest}
  class={className}
  sx={breadcrumb.ellipsis}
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
