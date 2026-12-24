<script lang="ts">
  import type { Snippet } from "svelte"

  import { DropdownMenu } from "../dropdown-menu"

  /**
   * One of the bar's menus, DropdownMenu's: the primitives' menu finds the bar around it. It takes
   * DropdownMenu's props (`open`, bound or with `onOpenChange`, `defaultOpen`) and renders no element.
   */
  let {
    open = $bindable(),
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

<DropdownMenu bind:open {...rest}>
  {@render children?.()}
</DropdownMenu>
