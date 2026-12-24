<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { PopoverTriggerProps } from "@ark-ui/svelte"

  import { PopoverTrigger } from "@ark-ui/svelte"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: PopoverTriggerProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<PopoverTrigger
  {...asChild === undefined ? {} : { asChild }}
  data-slot="popover-trigger"
  {...rest}
  sx={className as Sx}
>
  {@render children?.()}
</PopoverTrigger>
