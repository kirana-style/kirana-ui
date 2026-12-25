<script lang="ts">
  import type { Snippet } from "svelte"
  import { props as styleProps } from "@kirana-style/core"
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import {
    partProps,
    useQuestionnaireItem,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import type { PartProps } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    /** The caller's element in place of the legend, given its props. */
    asChild?: Snippet<[PartProps]> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  useQuestionnaireItem("QuestionnaireTitle")
  const own = $derived({ "data-slot": "questionnaire-title", ...rest })
  const look = $derived(styleProps(questionnaire.title, className as Sx))
</script>

{#if asChild}
  {@render asChild(partProps(own, look))}
{:else}
  <legend {...own} class={className} sx={questionnaire.title}>
    {@render children?.()}
  </legend>
{/if}
