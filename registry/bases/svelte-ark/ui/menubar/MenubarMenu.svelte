<script lang="ts">
  import { getContext, untrack } from "svelte"
  import type { Snippet } from "svelte"

  import { DropdownMenu } from "../dropdown-menu"
  import { MENUBAR } from "./bar"
  import type { MenubarBar } from "./bar"

  /**
   * One of the bar's menus, DropdownMenu's: Ark UI's menu, open as the bar asks, its trigger named
   * so the bar finds it. It takes DropdownMenu's props (`open`, bound or with `onOpenChange`, which
   * gets `{ open }`, `defaultOpen`) and renders no element.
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

  // Read once, as Base UI reads a default; kept here when the caller keeps none, so the bar can
  // switch it.
  let own = $state(untrack(() => defaultOpen))
  const get = () => open ?? own
  const set = (next: boolean) => {
    own = next
    open = next
    onOpenChange?.({ open: next })
  }
  const id = $props.id()
  const trigger = `menubar-trigger-${id}`
  const ids = { trigger }
  const bar = getContext<MenubarBar | undefined>(MENUBAR)
  $effect(() => bar?.add({ trigger, open: get, setOpen: set }))
</script>

<!-- Its rows go round from the last to the first, as Base UI's do; Ark's stop there unless told. -->
<DropdownMenu
  open={get()}
  onOpenChange={(details: { open: boolean }) => set(details.open)}
  {ids}
  loopFocus
  {...rest}
>
  {@render children?.()}
</DropdownMenu>
