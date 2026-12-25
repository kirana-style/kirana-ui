<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { useQuestionnaireItem } from "../../../../lib/svelte/questionnaire.svelte"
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

  const { read, item } = useQuestionnaireItem("QuestionnaireChoices")
  const attributes = $derived(read(() => item.choicesAttributes()))
</script>

<div
  {...attributes}
  data-slot="questionnaire-choices"
  {...rest}
  class={className}
  sx={questionnaire.choices}
>
  {@render children?.()}
</div>
