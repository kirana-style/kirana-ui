<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { useQuestionnaire } from "../../../../lib/svelte/questionnaire.svelte"
  import { button } from "../../../../styles/button.styles"
  import { questionnaire } from "../../../../styles/questionnaire.styles"

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  let {
    size = "default",
    variant = "default",
    disabled = false,
    tabindex,
    type = "submit",
    class: className,
    children,
    ...rest
  }: {
    size?: ButtonVariants["size"] | undefined
    variant?: ButtonVariants["variant"] | undefined
    disabled?: boolean | undefined
    /** Its tab stop while shown; hidden, it takes none. */
    tabindex?: number | undefined
    type?: "button" | "reset" | "submit" | undefined
    onclick?:
      | ((event: MouseEvent & { currentTarget: HTMLButtonElement }) => void)
      | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("questionnaire")

  const { questionnaire: logic, read } = useQuestionnaire("QuestionnaireSubmit")
  const attributes = $derived(
    read(() =>
      logic.navigationAttributes("submit", {
        disabled,
        tabIndex: tabindex,
        type,
      })
    )
  )
</script>

<button
  {...attributes}
  data-slot="questionnaire-submit"
  data-size={size}
  data-variant={variant}
  {...rest}
  class={className}
  sx={[button({ size, variant }), questionnaire.next]}
>
  {#if children}{@render children()}{:else}{labels().submit}{/if}
</button>
