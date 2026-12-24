<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { CollapsibleTriggerProps } from "@ark-ui/svelte"

  import { CollapsibleTrigger } from "@ark-ui/svelte"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: CollapsibleTriggerProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<CollapsibleTrigger
  {...asChild === undefined ? {} : { asChild }}
  data-slot="collapsible-trigger"
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</CollapsibleTrigger>
