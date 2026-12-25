<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import type { QuestionnaireItemStatus } from "../../../../lib/questionnaire"
  import {
    attachTo,
    createQuestionnaireItem,
  } from "../../../../lib/svelte/questionnaire.svelte"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  let {
    name,
    disabled = false,
    invalid = false,
    multiple = false,
    required = false,
    onStatusChange,
    "aria-describedby": describedBy,
    "aria-keyshortcuts": keyShortcuts,
    class: className,
    children,
    ...rest
  }: {
    name: string
    disabled?: boolean | undefined
    /** The caller's own verdict, as a schema's. */
    invalid?: boolean | undefined
    multiple?: boolean | undefined
    required?: boolean | undefined
    onStatusChange?: ((status: QuestionnaireItemStatus) => void) | undefined
    "aria-describedby"?: string | undefined
    "aria-keyshortcuts"?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const { read, item } = createQuestionnaireItem("QuestionnaireItem", () => ({
    name,
    disabled,
    invalid,
    multiple,
    required,
    onStatusChange,
  }))
  const attributes = $derived(
    read(() => item.attributes({ describedBy, keyShortcuts }))
  )
</script>

<fieldset
  {@attach attachTo<HTMLFieldSetElement>((element) => item.setElement(element))}
  {...attributes}
  data-slot="questionnaire-item"
  {...rest}
  class={className}
  sx={questionnaire.item}
>
  {@render children?.()}
</fieldset>
