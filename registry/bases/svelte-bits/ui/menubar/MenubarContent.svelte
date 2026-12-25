<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { tick } from "svelte"
  import type { Snippet } from "svelte"
  import { Menubar } from "bits-ui"

  import { physicalSide } from "../../../../lib/placement"
  import { dropdownMenu } from "../../../../styles/dropdown-menu.styles"
  import { menuSurface } from "../../../../styles/menu.styles"
  import { menubar } from "../../../../styles/menubar.styles"
  import { popupMotion } from "../../../../styles/overlay.styles"
  import { useDirection } from "../direction/context"

  // DropdownMenu's popup on Bits' menubar content, which moves to the next menu on the arrow keys.
  let {
    side = "bottom",
    sideOffset = 8,
    align = "start",
    alignOffset = -4,
    ref = $bindable(null),
    onOpenAutoFocus,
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
    ref?: HTMLElement | null | undefined
    onOpenAutoFocus?: ((event: Event) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // Base UI's placement, passed to Bits' content, whose sides are physical.
  const direction = useDirection()
  const dir = $derived(direction().dir)

  // Bits' menubar focuses its content as it opens, before placing it, and without
  // `preventScroll`: a menu low on the page scrolls it to its top. The content is focused here
  // instead, as Bits does it, without scrolling, as its dropdown menu's content is.
  const focusOnOpen = (event: Event) => {
    onOpenAutoFocus?.(event)
    if (event.defaultPrevented) return
    event.preventDefault()
    void tick().then(() => ref?.focus({ preventScroll: true }))
  }
</script>

<Menubar.Portal>
  <Menubar.Content
    data-slot="menubar-content"
    bind:ref
    onOpenAutoFocus={focusOnOpen}
    side={physicalSide(side, dir === "rtl")}
    {sideOffset}
    {align}
    {alignOffset}
    {dir}
    {...rest}
    sx={[
      popupMotion,
      menuSurface,
      dropdownMenu.content,
      menubar.content,
      className as Sx,
    ]}
  >
    {@render children?.()}
  </Menubar.Content>
</Menubar.Portal>
