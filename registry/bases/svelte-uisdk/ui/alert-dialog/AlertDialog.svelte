<script lang="ts">
  import type { Snippet } from "svelte"
  import { AlertDialog } from "@ui-sdk/svelte/alert-dialog"

  import { popupContainer } from "../../../../lib/svelte/uisdk-slot"

  /**
   * ui-sdk's alert dialog (it closes only by its buttons, as Base UI's): `open` bound, or given with `onOpenChange` called with
   * `{ open }`, as Svelte's Ark UI parts take it. Its popup renders in the body.
   */
  let {
    open = $bindable(),
    defaultOpen,
    onOpenChange,
    children,
    ...rest
  }: {
    open?: boolean | undefined
    defaultOpen?: boolean | undefined
    onOpenChange?: ((details: { open: boolean }) => void) | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<AlertDialog
  container={popupContainer()}
  {...(open === undefined ? {} : { open })}
  {...(defaultOpen === undefined ? {} : { defaultOpen })}
  {...rest}
  onOpenChange={(next: boolean) => {
    open = next
    onOpenChange?.({ open: next })
  }}
>
  {@render children?.()}
</AlertDialog>
