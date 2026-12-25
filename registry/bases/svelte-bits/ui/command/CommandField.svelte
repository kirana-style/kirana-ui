<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Command } from "bits-ui"

  import { command } from "../../../../styles/command.styles"

  /**
   * The command's input alone, with no group or icon around it: a search box of the caller's own,
   * inside `Command`. The arrows move the highlight and Enter chooses from it, and it is the
   * command's combobox.
   */
  let {
    class: className,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<!-- Bits' own input, which binds what is typed to the command's search. -->
<Command.Input
  data-slot="command-input"
  {...{ "cmdk-input": "" }}
  autocomplete="off"
  autocorrect="off"
  spellcheck="false"
  {...rest}
  sx={[command.input, className as Sx]}
/>
