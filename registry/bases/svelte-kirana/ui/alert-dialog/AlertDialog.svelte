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
    open?: boolean | undefined
    defaultOpen?: boolean | undefined
    onOpenChange?: ((details: { open: boolean }) => void) | undefined
    children?: Snippet | undefined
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

<!-- Bound through `setOpen`: the root writes the value it opens or closes to, and a value it
     is only given stops following a derived one once it has written it. -->
<AlertDialog.Root bind:open={() => current, setOpen}>
  {@render children?.()}
</AlertDialog.Root>
