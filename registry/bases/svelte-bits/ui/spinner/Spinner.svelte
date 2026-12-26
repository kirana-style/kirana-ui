<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import { spinner } from "../../../../styles/spinner.styles"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    label,
    class: className,
    ...rest
  }: {
    /** The spinner's name, which a screen reader announces: "Loading". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("spinner")
</script>

<IconPlaceholder
  data-slot="spinner"
  lucide="Loader2Icon"
  tabler="IconLoader"
  hugeicons="Loading03Icon"
  phosphor="SpinnerIcon"
  remixicon="RiLoaderLine"
  role="status"
  aria-label={label ?? labels().label}
  {...rest}
  sx={[spinner, className as Sx]}
/>
