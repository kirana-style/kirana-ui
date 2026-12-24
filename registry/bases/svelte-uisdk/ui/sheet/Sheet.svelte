<script lang="ts">
  import type { Snippet } from "svelte"
  import { Dialog } from "@ui-sdk/svelte/dialog"

  import { popupContainer } from "../../../../lib/svelte/uisdk-slot"

  /**
   * ui-sdk's sheet, as a sheet at an edge: `open` bound, or given with `onOpenChange` called with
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

<Dialog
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
</Dialog>
