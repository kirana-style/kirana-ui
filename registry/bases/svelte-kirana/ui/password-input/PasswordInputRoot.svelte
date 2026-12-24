<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { ChangeDetails } from "@kirana-ui/svelte"
  import { PasswordInput } from "@kirana-ui/svelte/password-input"
  import { untrack } from "svelte"

  import { inputGroup } from "../../../../styles/input-group.styles"
  import { passwordInput } from "../../../../styles/password-input.styles"

  /**
   * Kirana Primitives' password input: `visible` (or `bind:visible`), `defaultVisible`, read once, and
   * `onVisibleChange(visible, details)`; `toggleLabels` (`{ show, hide }`) is what the show/hide
   * button is called. A caller's `sx` arrives as `class`, merged after the
   * field's own.
   */
  let {
    visible = $bindable(),
    defaultVisible = false,
    onVisibleChange,
    class: className,
    children,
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
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state(untrack(() => defaultVisible))
  const get = () => visible ?? own
  const set = (next: boolean) => {
    own = next
    visible = next
  }
</script>

<PasswordInput.Root
  data-slot="password-input"
  bind:visible={get, set}
  {onVisibleChange}
  {...rest}
  sx={[inputGroup.root, passwordInput.root, className as Sx]}
>
  {@render children?.()}
</PasswordInput.Root>
