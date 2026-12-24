<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { NavigationMenuTrigger } from "@ui-sdk/svelte/navigation-menu"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { navigationMenu } from "../../../../styles/navigation-menu.styles"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={NavigationMenuTrigger}
  slotName="navigation-menu-trigger"
  tag="button"
  {...rest}
  sx={[navigationMenu.trigger, className as Sx]}
>
  {@render children?.()}

  <IconPlaceholder
    lucide="ChevronDownIcon"
    tabler="IconChevronDown"
    hugeicons="ArrowDown01Icon"
    phosphor="CaretDownIcon"
    remixicon="RiArrowDownSLine"
    aria-hidden="true"
    sx={navigationMenu.triggerIcon}
  />
</UisdkPart>
