<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { getContext } from "svelte"
  import type { Snippet } from "svelte"
  import {
    Portal,
    MenuContent,
    MenuPositioner,
    useMenuContext,
  } from "@ark-ui/svelte"

  import { contextMenu } from "../../../../styles/context-menu.styles"
  import { menuPositioner, menuSurface } from "../../../../styles/menu.styles"
  import { popupMotion } from "../../../../styles/overlay.styles"
  import { PLACEMENT } from "./placement"
  import {
    SUBMENU_CONTENT,
    closeSubmenuOffItsRow,
    closeSubmenuOnEscape,
    followSubmenuFocus,
  } from "./submenu-focus"
  import type { SubmenuContent } from "./submenu-focus"

  let {
    side = "inline-end",
    sideOffset = 0,
    align = "start",
    alignOffset = -3,
    class: className,
    children,
    ...rest
  }: {
    // Declared here, not imported: Vue resolves an imported props type through TypeScript's
    // JavaScript API, which TypeScript 7 does not have.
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

  // Base UI's placement, which the root places the popup with.

  const placement = getContext(PLACEMENT) ?? undefined
  $effect(() => {
    if (placement)
      Object.assign(placement, { side, sideOffset, align, alignOffset })
  })

  // It takes the focus as a row of it is highlighted and gives it back as it closes, in that same
  // task, closes as the menu around it moves off its row, and Escape closes it alone
  // (`submenu-focus.ts`).
  const menu = useMenuContext()
  const submenu = getContext<SubmenuContent | undefined>(SUBMENU_CONTENT)
  let content = $state<HTMLElement | null>(null)
  $effect(() => {
    const element = content
    if (!element) return
    if (submenu) submenu.element = element
    const open = () => menu().open
    const close = () => menu().setOpen(false)
    const releases = [
      followSubmenuFocus(element, open),
      closeSubmenuOffItsRow(element, open, close),
      closeSubmenuOnEscape(element, open, close),
    ]
    return () => {
      for (const release of releases) release()
      if (submenu?.element === element) submenu.element = null
    }
  })
</script>

<Portal>
  <MenuPositioner sx={menuPositioner}>
    <MenuContent
      data-slot="context-menu-sub-content"
      {...rest}
      bind:ref={content}
      sx={[
        popupMotion,
        menuSurface,
        contextMenu.content,
        contextMenu.subContent,
        className as Sx,
      ]}
    >
      {@render children?.()}
    </MenuContent>
  </MenuPositioner>
</Portal>
