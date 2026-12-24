<script lang="ts">
  import type { Snippet } from "svelte"
  import { Popover } from "@ui-sdk/svelte/popover"

  import { popupContainer } from "../../../../lib/svelte/uisdk-slot"

  /**
   * ui-sdk's popover, taking Ark UI's root's props. `open` is bound, or given with `onOpenChange` called with `{ open }`, as Svelte's Ark UI
   * parts take it. Its popup renders in the body, as Base UI's portal puts it.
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

<Popover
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
</Popover>
