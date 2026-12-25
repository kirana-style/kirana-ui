<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import type {
    QuestionnaireItemDefinition,
    QuestionnaireShortcutMode,
  } from "../../../../lib/questionnaire"
  import {
    attachTo,
    createQuestionnaireRoot,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    defaultItem,
    item = $bindable(),
    items,
    noValidate = true,
    onItemChange,
    shortcuts,
    onsubmit,
    onreset,
    onkeydown,
    class: className,
    children,
    ...rest
  }: {
    defaultItem?: string | undefined
    /** The active item, held by the caller (`bind:item`, or with `onItemChange`). */
    item?: string | undefined
    items?: readonly QuestionnaireItemDefinition[] | undefined
    noValidate?: boolean | undefined
    onItemChange?: ((item: string) => void) | undefined
    shortcuts?: QuestionnaireShortcutMode | undefined
    /** The form submitted, once every item is answered or skipped. */
    onsubmit?:
      | ((event: SubmitEvent & { currentTarget: HTMLFormElement }) => void)
      | undefined
    onreset?:
      | ((event: Event & { currentTarget: HTMLFormElement }) => void)
      | undefined
    onkeydown?: ((event: KeyboardEvent) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const { questionnaire: logic, read } = createQuestionnaireRoot(() => ({
    defaultItem,
    item,
    items,
    noValidate,
    onItemChange: (next: string) => {
      if (item !== undefined) item = next
      onItemChange?.(next)
    },
    shortcuts,
  }))
  const attributes = $derived(read(() => logic.attributes()))
</script>

<form
  {@attach attachTo<HTMLFormElement>((form) => logic.setForm(form))}
  {...attributes}
  data-slot="questionnaire"
  {...rest}
  class={className}
  sx={questionnaire.root}
  onkeydown={(event) => {
    onkeydown?.(event)
    logic.keyDown(event)
  }}
  onreset={(event) => {
    onreset?.(event)
    logic.reset(event)
  }}
  onsubmit={(event) => {
    if (logic.submit(event)) onsubmit?.(event)
  }}
>
  {@render children?.()}
</form>
