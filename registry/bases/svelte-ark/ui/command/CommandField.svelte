<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue, HTMLInputAttributes } from "svelte/elements"

  import { ListboxInput } from "@ark-ui/svelte"

  import { command } from "../../../../styles/command.styles"
  import { useCommand } from "./context"

  /**
   * The command's input alone, with no group or icon around it: a search box of the caller's own,
   * inside `Command`. The arrows move the highlight and Enter chooses from it, and it names the list
   * it controls and the row highlighted. Its `oninput` is heard after the command has taken what
   * was typed.
   */
  let {
    class: className,
    oninput,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    oninput?: HTMLInputAttributes["oninput"] | undefined
    [attribute: string]: unknown
  } = $props()

  const ctx = useCommand()
</script>

<ListboxInput>
  {#snippet asChild(props)}
    <input
      {...props()}
      class={props().class}
      style={props().style}
      data-slot="command-input"
      {...{ "cmdk-input": "" }}
      autocomplete="off"
      autocorrect="off"
      spellcheck="false"
      type="text"
      value={ctx.query}
      {...rest}
      sx={[command.input, className as Sx]}
      oninput={(event) => {
        ctx.query = event.currentTarget.value
        oninput?.(event)
      }}
    />
  {/snippet}
</ListboxInput>
