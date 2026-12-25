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

<span
  data-slot="questionnaire-choice-description"
  {...rest}
  class={className}
  sx={questionnaire.choiceDescription}
>
  {@render children?.()}
</span>
