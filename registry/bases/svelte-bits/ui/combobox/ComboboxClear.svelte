<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { InputGroupButton } from "../input-group"
  import { useCombobox } from "./context"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    label,
    class: className,
    ...rest
  }: {
    /** The button's name, which a screen reader announces: "Clear". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("combobox")

  // Bits has no clear trigger: the choice and what is typed are cleared here, as Ark UI's.
  const ctx = useCombobox()
</script>

<InputGroupButton
  data-slot="combobox-clear"
  aria-label={label ?? labels().clear}
  variant="ghost"
  size="icon-xs"
  {...rest}
  onclick={() => ctx.clear()}
  sx={[className as Sx]}
>
  <IconPlaceholder
    lucide="XIcon"
    tabler="IconX"
    hugeicons="Cancel01Icon"
    phosphor="XIcon"
    remixicon="RiCloseLine"
  />
</InputGroupButton>
