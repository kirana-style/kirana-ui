<script lang="ts">
  import { setContext } from "svelte"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { command } from "../../../../styles/command.styles"
  import { COMMAND_GROUP, useCommand } from "./context"

  let {
    heading,
    class: className,
    children,
    ...rest
  }: {
    heading?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const ctx = useCommand()
  const group = Symbol("group")
  setContext(COMMAND_GROUP, group)
  const id = $props.id()
</script>

<!-- A group with no match leaves the list, as cmdk's; its items stay mounted to be counted. -->
<div
  style:display={ctx.groupVisible(group) ? undefined : "none"}
  data-slot="command-group"
  {...{ "cmdk-group": "" }}
  role="presentation"
  {...rest}
  class={className}
  sx={command.group}
>
  {#if heading}
    <div {id} {...{ "cmdk-group-heading": "" }} aria-hidden="true">
      {heading}
    </div>
  {/if}
  <div
    {...{ "cmdk-group-items": "" }}
    role="group"
    aria-labelledby={heading ? id : undefined}
  >
    {@render children?.()}
  </div>
</div>
