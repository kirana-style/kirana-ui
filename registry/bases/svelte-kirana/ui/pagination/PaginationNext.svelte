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
    /** The words the link shows: "Next". */
    text?: string | undefined
    /** The link's name, which a screen reader announces: "Go to next page". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("pagination")
</script>

<PaginationLink
  aria-label={label ?? labels().nextLabel}
  size="default"
  {...rest}
  sx={[pagination.next, className as Sx]}
>
  <span sx={pagination.text}>
    {text ?? labels().next}
  </span>
  <IconPlaceholder
    lucide="ChevronRightIcon"
    tabler="IconChevronRight"
    hugeicons="ArrowRight01Icon"
    phosphor="CaretRightIcon"
    remixicon="RiArrowRightSLine"
    data-icon="inline-end"
    sx={pagination.flip}
  />
</PaginationLink>
