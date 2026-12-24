<script lang="ts">
  import type { Snippet } from "svelte"
  import { Drawer } from "@ui-sdk/svelte/drawer"

  import { popupContainer } from "../../../../lib/svelte/uisdk-slot"
  import { setDrawer } from "./context"
  import type { DrawerContext, SnapPoint, SwipeDirection } from "./context"

  /**
   * ui-sdk's drawer, with Svelte's Ark UI part's props: `swipeDirection` (the edge it leaves
   * through) is ui-sdk's `side`, `disablePointerDismissal` its `closeOnOutsidePress` inverted,
   * `snapPoints` as fractions or lengths, which ui-sdk reads the same; `open` is bound, or given
   * with `onOpenChange` called with `{ open }`. Its popup renders in the body.
   */
  let {
    open = $bindable(),
    defaultOpen,
    onOpenChange,
    modal = true,
    showSwipeHandle = false,
    snapPoints,
    swipeDirection = "down",
    disablePointerDismissal,
    children,
    ...rest
  }: {
    open?: boolean | undefined
    defaultOpen?: boolean | undefined
    onOpenChange?: ((details: { open: boolean }) => void) | undefined
    modal?: boolean | undefined
    showSwipeHandle?: boolean | undefined
    snapPoints?: SnapPoint[] | undefined
    swipeDirection?: SwipeDirection | undefined
    disablePointerDismissal?: boolean | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const SIDES = {
    up: "top",
    down: "bottom",
    left: "left",
    right: "right",
  } as const

  const context: DrawerContext = $state({
    get hasSnapPoints() {
      return (snapPoints?.length ?? 0) > 0
    },
    get modal() {
      return modal
    },
    get showSwipeHandle() {
      return showSwipeHandle
    },
    get swipeDirection() {
      return swipeDirection
    },
  })
  setDrawer(context)
</script>

<Drawer
  container={popupContainer()}
  {modal}
  snapPoints={snapPoints as never}
  side={SIDES[swipeDirection]}
  {...
    disablePointerDismissal === undefined
      ? {}
      : { closeOnOutsidePress: !disablePointerDismissal }
  }
  {...open === undefined ? {} : { open }}
  {...defaultOpen === undefined ? {} : { defaultOpen }}
  {...rest}
  onOpenChange={(next: boolean) => {
    open = next
    onOpenChange?.({ open: next })
  }}
>
  {@render children?.()}
</Drawer>
