<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { ProgressLabelProps } from "@ark-ui/svelte"

  import { ProgressLabel } from "@ark-ui/svelte"

  import { progress } from "../../../../styles/progress.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: ProgressLabelProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<ProgressLabel
  {...asChild === undefined ? {} : { asChild }}
  data-slot="progress-label"
  {...rest}
  sx={[progress.label, className as Sx]}
>
  {@render children?.()}
</ProgressLabel>
