<script lang="ts">
  import type { Snippet } from "svelte"
  import { Tooltip } from "@ui-sdk/svelte/tooltip"

  import { popupContainer } from "../../../../lib/svelte/uisdk-slot"

  /**
   * ui-sdk's tooltip, taking Ark UI's root's props: `openDelay` is its `delay`, `0` as upstream's site opens a tooltip at once. `open` is bound, or given with `onOpenChange` called with `{ open }`, as Svelte's Ark UI
   * parts take it. Its popup renders in the body, as Base UI's portal puts it.
   */
  let {
    open = $bindable(),
    defaultOpen,
    openDelay = 0,
    onOpenChange,
    children,
    ...rest
  }: {
    open?: boolean | undefined
    defaultOpen?: boolean | undefined
    openDelay?: number | undefined
    onOpenChange?: ((details: { open: boolean }) => void) | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Tooltip
  container={popupContainer()}
  delay={openDelay}
  {...(open === undefined ? {} : { open })}
  {...(defaultOpen === undefined ? {} : { defaultOpen })}
  {...rest}
  onOpenChange={(next: boolean) => {
    open = next
    onOpenChange?.({ open: next })
  }}
>
  {@render children?.()}
</Tooltip>
