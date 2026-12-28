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
    side = "inline-end",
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

  // Base UI's placement and distance to the viewport's edges, passed to Bits' content, whose sides
  // are physical.
  const direction = useDirection()
  const dir = $derived(direction().dir)

  // Escape closes this submenu alone and gives its row the focus, as Base UI's does. Bits UI's
  // submenu passes Escape to the menu around it unless told otherwise, and the whole menu closes;
  // with `escapeKeydownBehavior` "close" the innermost menu open hears it, and Bits closes that
  // submenu alone. Bits leaves the focus where it was, so focus inside the submenu falls to
  // `<body>` as it leaves the page and the arrow keys reach no menu: the row that opens it takes
  // the focus here first, as Bits gives it the focus when the arrow key back closes the submenu.
  let content = $state<HTMLElement | null>(null)
  const onEscapeKeydown = (event: KeyboardEvent) => {
    ;(rest.onEscapeKeydown as ((event: KeyboardEvent) => void) | undefined)?.(
      event
    )
    if (event.defaultPrevented || !content) return
    content.ownerDocument
      .querySelector<HTMLElement>(`[aria-controls="${CSS.escape(content.id)}"]`)
      ?.focus({ preventScroll: true })
  }
</script>

<ContextMenu.Portal>
  <ContextMenu.SubContent
    data-slot="context-menu-sub-content"
    side={physicalSide(side, dir === "rtl")}
    {sideOffset}
    {align}
    {alignOffset}
    collisionPadding={5}
    {dir}
    escapeKeydownBehavior="close"
    {...rest}
    bind:ref={content}
    {onEscapeKeydown}
    sx={[
      popupMotion,
      menuSurface,
      contextMenu.content,
      contextMenu.subContent,
      className as Sx,
    ]}
  >
    {@render children?.()}
  </ContextMenu.SubContent>
</ContextMenu.Portal>
