<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { questionnaireId } from "../../../../lib/questionnaire"
  import { useQuestionnaireItem } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    id,
    class: className,
    children,
    ...rest
  }: {
    id?: string | undefined
    class?: ClassValue | null | undefined
    /** Its message; the questionnaire's own by default. */
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const { item, read } = useQuestionnaireItem("QuestionnaireError")
  const ownId = questionnaireId()
  const errorId = $derived(id ?? ownId)
  // It describes the item while the item is invalid.
  $effect(() => item.addError(errorId))
  const error = $derived(read(() => item.error(errorId)))
</script>

<p
  {...error.attributes}
  data-slot="questionnaire-error"
  {...rest}
  class={className}
  sx={questionnaire.error}
>
  {#if children}{@render children()}{:else}{error.message}{/if}
</p>
