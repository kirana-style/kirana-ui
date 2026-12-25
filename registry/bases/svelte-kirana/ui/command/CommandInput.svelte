<script lang="ts">
  import type { ClassValue } from "svelte/elements"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { command } from "../../../../styles/command.styles"
  import { InputGroup, InputGroupAddon } from "../input-group"
  import CommandField from "./CommandField.svelte"

  let {
    class: className,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div data-slot="command-input-wrapper" sx={command.inputWrapper}>
  <InputGroup sx={command.inputGroup}>
    <CommandField {...rest} class={className} />
    <InputGroupAddon>
      <IconPlaceholder
        lucide="SearchIcon"
        tabler="IconSearch"
        hugeicons="SearchIcon"
        phosphor="MagnifyingGlassIcon"
        remixicon="RiSearchLine"
        sx={command.inputIcon}
      />
    </InputGroupAddon>
  </InputGroup>
</div>
