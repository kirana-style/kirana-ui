<script lang="ts">
  import type { Snippet } from "svelte"
  import { props as styleProps } from "@kirana-style/core"
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import type { QuestionnaireProgressState } from "../../../../lib/questionnaire"
  import {
    partProps,
    useQuestionnaire,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import type { PartProps } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    /** The caller's element in place of the bar's, given its props and the progress. */
    asChild?: Snippet<[PartProps, QuestionnaireProgressState]> | undefined
    class?: ClassValue | null | undefined
    /** What the bar shows, given the progress; its label by default. */
    children?: Snippet<[QuestionnaireProgressState]> | undefined
    [attribute: string]: unknown
  } = $props()

  const { questionnaire: logic, read } = useQuestionnaire(
    "QuestionnaireProgress"
  )
  const progress = $derived(read(() => logic.progress()))
  const state = $derived(read(() => logic.state()))
  const own = $derived({
    ...progress.attributes,
    "data-slot": "questionnaire-progress",
    ...rest,
  })
  const look = $derived(styleProps(questionnaire.progress, className as Sx))
</script>

{#if asChild}
  {@render asChild(partProps(own, look), state)}
{:else}
  <div {...own} class={className} sx={questionnaire.progress}>
    {#if children}{@render children(state)}{:else}{progress.label}{/if}
  </div>
{/if}
