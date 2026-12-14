<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { DropdownMenuRadioGroup } from "../dropdown-menu"

  // DropdownMenu's: `bind:value`, or `value` with `onValueChange` (`{ value }`), or `defaultValue`.
  let {
    value = $bindable(),
    class: className,
    children,
    ...rest
  }: {
    value?: string
    defaultValue?: string
    onValueChange?: (details: { value: string }) => void
    class?: ClassValue | null
    children?: Snippet
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuRadioGroup data-slot="menubar-radio-group" bind:value {...rest} sx={className as Sx}>
  {@render children?.()}
</DropdownMenuRadioGroup>
