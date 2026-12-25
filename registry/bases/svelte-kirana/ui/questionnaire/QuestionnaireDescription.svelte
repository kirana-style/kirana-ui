<script lang="ts">
  import type { Snippet } from "svelte"
  import { props as styleProps } from "@kirana-style/core"
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import { questionnaireId } from "../../../../lib/questionnaire"
  import {
    partProps,
    useQuestionnaireItem,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import type { PartProps } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    id,
    asChild,
    class: className,
    children,
    ...rest
  }: {
    id?: string | undefined
    /** The caller's element in place of the paragraph, given its props. */
    asChild?: Snippet<[PartProps]> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const { item } = useQuestionnaireItem("QuestionnaireDescription")
  const ownId = questionnaireId()
  const descriptionId = $derived(id ?? ownId)
  // It describes the item while it is drawn.
  $effect(() => item.addDescription(descriptionId))
  const own = $derived({
    id: descriptionId,
    "data-slot": "questionnaire-description",
    ...rest,
  })
  const look = $derived(styleProps(questionnaire.description, className as Sx))
</script>

{#if asChild}
  {@render asChild(partProps(own, look))}
{:else}
  <p {...own} class={className} sx={questionnaire.description}>
    {@render children?.()}
  </p>
{/if}
