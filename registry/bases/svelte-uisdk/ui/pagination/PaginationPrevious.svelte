<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import PaginationLink from "./PaginationLink.svelte"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { pagination } from "../../../../styles/pagination.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    text,
    label,
    class: className,
    ...rest
  }: {
    /** The words the link shows: "Previous". */
    text?: string | undefined
    /** The link's name, which a screen reader announces: "Go to previous page". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("pagination")
</script>

<PaginationLink
  aria-label={label ?? labels().previousLabel}
  size="default"
  {...rest}
  sx={[pagination.previous, className as Sx]}
>
  <IconPlaceholder
    lucide="ChevronLeftIcon"
    tabler="IconChevronLeft"
    hugeicons="ArrowLeft01Icon"
    phosphor="CaretLeftIcon"
    remixicon="RiArrowLeftSLine"
    data-icon="inline-start"
    sx={pagination.flip}
  />
  <span sx={pagination.text}>
    {text ?? labels().previous}
  </span>
</PaginationLink>
