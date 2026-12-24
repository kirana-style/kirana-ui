<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { RadioGroup } from "@kirana-ui/svelte/radio-group"
  import { untrack } from "svelte"

  import { radioGroup } from "../../../../styles/radio-group.styles"

  /**
   * Bits UI's radio group, taking Svelte's Ark UI parts' props: `value`, `defaultValue`, and
   * `onValueChange` called with `{ value }`.
   */
  let {
    defaultValue,
    value,
    onValueChange,
    class: className,
    children,
    ...rest
  }: {
    defaultValue?: string | undefined
    value?: string | undefined
    onValueChange?: ((details: { value: string }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state(untrack(() => defaultValue ?? ""))
</script>

<RadioGroup.Root
  data-slot="radio-group"
  {...rest}
  value={value ?? own}
  onValueChange={(next: string | null) => {
    // `null` only when a form's reset takes the group back to none.
    own = next ?? ""
    onValueChange?.({ value: next ?? "" })
  }}
  sx={[radioGroup.root, className as Sx]}
>
  {@render children?.()}
</RadioGroup.Root>
