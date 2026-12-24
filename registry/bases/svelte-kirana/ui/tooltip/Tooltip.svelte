<script lang="ts">
  import { untrack } from "svelte"
  import type { Snippet } from "svelte"
  import { Tooltip } from "@kirana-ui/svelte/tooltip"

  /**
   * Kirana Primitives' tooltip, taking Ark UI's props: `open` (bound or with `onOpenChange`, which gets
   * `{ open }`), `defaultOpen`, `openDelay`. It opens at once, as shadcn/ui's `TooltipProvider`
   * (`delay = 0`) does, through the root's `delay`.
   */
  let {
    open = $bindable(),
    defaultOpen = false,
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

  // Read once, as Base UI reads a default.
  let own = $state(untrack(() => defaultOpen))
  const get = () => open ?? own
  const set = (next: boolean) => {
    own = next
    open = next
    onOpenChange?.({ open: next })
  }
</script>

<!-- Svelte's Ark UI parts' `openDelay`, the root's `delay`: 0, as upstream's site wraps every page. -->
<Tooltip.Root bind:open={get, set} delay={openDelay} {...rest}>
  {@render children?.()}
</Tooltip.Root>
