<script lang="ts">
  import type { ClassValue } from "svelte/elements"

  import type { QuestionnaireInputType } from "../../../../lib/questionnaire"
  import {
    attachTo,
    createQuestionnaireInput,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import { input } from "../../../../styles/input.styles"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    defaultValue,
    disabled = false,
    type = "text",
    value = $bindable(),
    oninput,
    class: className,
    ...rest
  }: {
    defaultValue?: string | number | undefined
    disabled?: boolean | undefined
    type?: QuestionnaireInputType | undefined
    /** Its value, held by the caller (`bind:value`). */
    value?: string | number | undefined
    oninput?:
      | ((event: Event & { currentTarget: HTMLInputElement }) => void)
      | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const { input: answer, read } = createQuestionnaireInput(() => ({
    defaultValue,
    disabled,
    type,
    value,
  }))
  const attributes = $derived(read(() => answer.attributes()))
  /** A held value is bound; an own one is the element's, from its default. */
  const held = $derived(value === undefined ? {} : { value })
</script>

<div data-slot="questionnaire-input-wrapper" sx={questionnaire.inputWrapper}>
  <input
    {@attach attachTo<HTMLInputElement>((element) =>
      answer.setElement(element)
    )}
    {...attributes}
    {...held}
    data-slot="questionnaire-input"
    {...rest}
    class={className}
    sx={[input, questionnaire.input]}
    oninput={(event) => {
      if (value !== undefined) value = event.currentTarget.value
      oninput?.(event)
      answer.input(event)
    }}
  />
</div>
