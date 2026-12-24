<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { ChangeDetails } from "@kirana-ui/svelte"

  import PasswordInputInput from "./PasswordInputInput.svelte"
  import PasswordInputRoot from "./PasswordInputRoot.svelte"
  import PasswordInputToggle from "./PasswordInputToggle.svelte"

  /**
   * The whole field: the input and its show/hide button. Its props are the input's (`id`, `name`,
   * `placeholder`, `autocomplete` …) and the root's own (`bind:visible`, `defaultVisible`,
   * `onVisibleChange`, `onValueChange`, `disabled`, and `toggleLabels`, `{ show, hide }`, what the
   * show/hide button is called); `sx` styles the field, as the root draws it.
   */
  let {
    visible = $bindable(),
    defaultVisible,
    onVisibleChange,
    onValueChange,
    disabled,
    toggleLabels,
    class: className,
    ...rest
  }: {
    visible?: boolean | undefined
    defaultVisible?: boolean | undefined
    onVisibleChange?:
      | ((visible: boolean, details: ChangeDetails) => void)
      | undefined
    onValueChange?:
      | ((value: string, details: ChangeDetails) => void)
      | undefined
    disabled?: boolean | undefined
    toggleLabels?:
      | { show?: string | undefined; hide?: string | undefined }
      | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<PasswordInputRoot
  bind:visible
  {defaultVisible}
  {onVisibleChange}
  {onValueChange}
  {disabled}
  {toggleLabels}
  sx={className as Sx}
>
  <PasswordInputInput {...rest} />
  <PasswordInputToggle />
</PasswordInputRoot>
