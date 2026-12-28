<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { ContextMenu } from "bits-ui"

  import { physicalSide } from "../../../../lib/placement"
  import { contextMenu } from "../../../../styles/context-menu.styles"
  import { menuSurface } from "../../../../styles/menu.styles"
  import { popupMotion } from "../../../../styles/overlay.styles"
  import { useDirection } from "../direction/context"

  let {
    side = "right",
    sideOffset = 0,
    align = "start",
    alignOffset = 4,
    class: className,
    children,
    ...rest
  }: {
    side?:
      | "top"
      | "right"
      | "bottom"
      | "left"
      | "inline-start"
      | "inline-end"
      | undefined
    sideOffset?: number | undefined
    align?: "start" | "center" | "end" | undefined
    alignOffset?: number | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // Base UI's placement against the pointer and distance to the viewport's edges, passed to Bits'
  // content, whose sides are physical. The pointer is an anchor with no size, and Bits UI's default
  // `sticky`, "partial", keeps the popup touching its anchor, which takes `alignOffset` back:
  // "always" leaves the offset, and still keeps the popup in the viewport.
  const direction = useDirection()
  const dir = $derived(direction().dir)

  // Bits UI's menu item is chosen by a pointer released over it after a press that began
  // elsewhere, whatever its button. Where the menu opens on the right button's press (Linux and
  // macOS), it opens at the pointer, so that button's release, which follows at once, would choose
  // the item under it and close the menu; Base UI's and Ark UI's items are not chosen by it. So
  // the content stops the release of any button but the primary one before its items hear it:
  // Bits' item ignores a release whose default is prevented.
  const onpointerupcapture = (event: PointerEvent) => {
    if (event.button !== 0) event.preventDefault()
    ;(rest.onpointerupcapture as ((event: PointerEvent) => void) | undefined)?.(
      event
    )
  }
</script>

<ContextMenu.Portal>
  <ContextMenu.Content
    data-slot="context-menu-content"
    side={physicalSide(side, dir === "rtl")}
    {sideOffset}
    {align}
    {alignOffset}
    sticky="always"
    collisionPadding={5}
    {dir}
    {...rest}
    {onpointerupcapture}
    sx={[popupMotion, menuSurface, contextMenu.content, className as Sx]}
  >
    {@render children?.()}
  </ContextMenu.Content>
</ContextMenu.Portal>
