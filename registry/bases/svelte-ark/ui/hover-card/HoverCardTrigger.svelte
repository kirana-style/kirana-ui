<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { HoverCardTriggerProps } from "@ark-ui/svelte"

  import { HoverCardTrigger } from "@ark-ui/svelte"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: HoverCardTriggerProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<HoverCardTrigger
  {...asChild === undefined ? {} : { asChild }}
  data-slot="hover-card-trigger"
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</HoverCardTrigger>
