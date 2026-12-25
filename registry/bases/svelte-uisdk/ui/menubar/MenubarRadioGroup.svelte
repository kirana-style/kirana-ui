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
    value?: string | undefined
    defaultValue?: string | undefined
    onValueChange?: ((details: { value: string }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<DropdownMenuRadioGroup
  data-slot="menubar-radio-group"
  bind:value
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</DropdownMenuRadioGroup>
