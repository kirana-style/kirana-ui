<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { CommandInput } from "@ui-sdk/svelte/command"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { command } from "../../../../styles/command.styles"

  /**
   * The command's input alone, with no group or icon around it: a search box of the caller's own,
   * inside `Command`. The arrows move the highlight and Enter chooses from it, and it is the
   * command's combobox.
   */
  let {
    class: className,
    children: _children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<UisdkPart
  part={CommandInput}
  slotName="command-input"
  tag="input"
  cmdk-input
  autocomplete="off"
  autocorrect="off"
  spellcheck="false"
  {...rest}
  sx={[command.input, className as Sx]}
/>
