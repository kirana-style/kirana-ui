<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="questionnaire-actions"
  {...rest}
  class={className}
  sx={questionnaire.actions}
>
  {@render children?.()}
</div>
