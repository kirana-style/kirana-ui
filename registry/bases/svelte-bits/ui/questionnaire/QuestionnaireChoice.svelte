<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import {
    attachTo,
    createQuestionnaireChoice,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    value,
    checked,
    defaultChecked = false,
    disabled = false,
    onchange,
    class: className,
    children,
    ...rest
  }: {
    value: string
    /** Its checked state, held by the caller, which follows `onchange`. */
    checked?: boolean | undefined
    defaultChecked?: boolean | undefined
    disabled?: boolean | undefined
    /** Its input's `change`; a handler preventing it keeps the choice as it was. */
    onchange?:
      | ((event: Event & { currentTarget: HTMLInputElement }) => void)
      | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const { choice, read } = createQuestionnaireChoice(() => ({
    value,
    checked,
    defaultChecked,
    disabled,
  }))
  const attributes = $derived(read(() => choice.attributes()))
  const inputAttributes = $derived(read(() => choice.inputAttributes()))
  const shortcut = $derived(read(() => choice.state().shortcut))
</script>

<label
  {...attributes}
  data-slot="questionnaire-choice"
  {...rest}
  class={className}
  sx={questionnaire.choice}
>
  <input
    {@attach attachTo<HTMLInputElement>((input) => choice.setElement(input))}
    {...inputAttributes}
    data-slot="questionnaire-choice-input"
    sx={questionnaire.choiceInput}
    onchange={(event) => {
      onchange?.(event)
      choice.change(event)
    }}
  />
  <span
    aria-hidden="true"
    data-slot="questionnaire-choice-indicator"
    sx={questionnaire.indicator}
  >
    <span
      data-slot="questionnaire-choice-indicator-dot"
      sx={[questionnaire.dot, questionnaire.dotDark]}
    ></span>
    <IconPlaceholder
      data-slot="questionnaire-choice-indicator-check"
      lucide="CheckIcon"
      tabler="IconCheck"
      hugeicons="Tick02Icon"
      phosphor="CheckIcon"
      remixicon="RiCheckLine"
      sx={questionnaire.check}
    />
  </span>
  <span data-slot="questionnaire-choice-label" sx={questionnaire.label}>
    {@render children?.()}
  </span>
  <span
    aria-hidden="true"
    hidden={shortcut === null}
    data-shortcut={shortcut ?? undefined}
    data-slot="questionnaire-choice-shortcut"
    sx={questionnaire.shortcut}
  >
    {shortcut}
  </span>
</label>
