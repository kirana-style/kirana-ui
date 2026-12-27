<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { CommandList } from "@ui-sdk/svelte/command"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { command } from "../../../../styles/command.styles"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("command")
</script>

<UisdkPart
  part={CommandList}
  slotName="command-list"
  tag="div"
  cmdk-list
  aria-label={labels().list}
  {...rest}
  sx={[command.list, className as Sx]}
>
  <div {...{ "cmdk-list-sizer": "" }}>{@render children?.()}</div>
</UisdkPart>
