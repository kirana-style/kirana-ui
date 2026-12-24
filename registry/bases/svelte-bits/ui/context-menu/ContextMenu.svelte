<script lang="ts">
  import { untrack } from "svelte"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "bits-ui"

  /**
   * Bits UI's context menu, taking Ark UI's props as Svelte's other parts do: `open` (bound or with
   * `onOpenChange`, which gets `{ open }`), `defaultOpen` for one that keeps its own. It renders no
   * element; the rest goes to Bits' root.
   */
  let {
    open = $bindable(),
    defaultOpen = false,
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

  // Read once, as Base UI reads a default.
  let own = $state(untrack(() => defaultOpen))
  const get = () => open ?? own
  const set = (next: boolean) => {
    own = next
    open = next
    onOpenChange?.({ open: next })
  }
</script>

<!-- Closed, the popup leaves the page, as Base UI's does; Bits keeps it while its exit runs. -->
<ContextMenu.Root bind:open={get, set} {...rest}>
  {@render children?.()}
</ContextMenu.Root>
