<script lang="ts">
  import { AlertDialog } from "@kirana-ui/svelte/alert-dialog"
  import type { Snippet } from "svelte"

  /**
   * Kirana Primitives' AlertDialog: its role, and no closing from outside, as Base UI's. `open` (or `bind:open`) and `defaultOpen`, read once; `onOpenChange` gets
   * `details.open`, the Ark UI parts' shape, where Kirana Primitives passes the boolean.
   */
  let {
    open = $bindable(),
    defaultOpen = false,
    onOpenChange,
    children,
  }: {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (details: { open: boolean }) => void
    children?: Snippet
    [attribute: string]: unknown
  } = $props()

  // The first value only, as Base UI's `defaultOpen`.
  // svelte-ignore state_referenced_locally
  let own = $state(defaultOpen)
  const current = $derived(open ?? own)
  const setOpen = (next: boolean) => {
    own = next
    open = next
    onOpenChange?.({ open: next })
  }
</script>

<AlertDialog.Root open={current} onOpenChange={setOpen}>
  {@render children?.()}
</AlertDialog.Root>
