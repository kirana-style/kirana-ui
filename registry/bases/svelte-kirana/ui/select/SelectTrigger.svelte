<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Select } from "@kirana-ui/svelte/select"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { propsFn } from "../../../../lib/svelte/as-child"
  import type { AsChild } from "../../../../lib/svelte/as-child"
  import { select } from "../../../../styles/select.styles"

  // `id`, a label's `for`, is the trigger's own.
  let {
    size = "default",
    asChild,
    class: className,
    children,
    ...rest
  }: {
    size?: "sm" | "default" | undefined
    id?: string | undefined
    asChild?: AsChild<"button"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

{#if asChild}
  <Select.Trigger
    data-slot="select-trigger"
    data-size={size}
    {...rest}
    sx={[select.trigger, className as Sx]}
  >
    {#snippet child({ props })}
      {@render asChild(propsFn({ type: "button", ...props }))}
    {/snippet}
  </Select.Trigger>
{:else}
  <Select.Trigger
    data-slot="select-trigger"
    data-size={size}
    {...rest}
    sx={[select.trigger, className as Sx]}
  >
    {@render children?.()}
    <!-- Base UI's `Select.Icon`, which Kirana Primitives' select has not: the icon itself. -->
    <IconPlaceholder
      aria-hidden="true"
      lucide="ChevronDownIcon"
      tabler="IconSelector"
      hugeicons="UnfoldMoreIcon"
      phosphor="CaretDownIcon"
      remixicon="RiArrowDownSLine"
      sx={select.triggerIcon}
    />
  </Select.Trigger>
{/if}
