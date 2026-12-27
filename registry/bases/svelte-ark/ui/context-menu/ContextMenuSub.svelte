<script lang="ts">
  import { setContext } from "svelte"
  import type { Snippet } from "svelte"

  import { MenuRoot, useLocaleContext } from "@ark-ui/svelte"
  import type { MenuRootProps } from "@ark-ui/svelte"
  // A submenu is a menu inside the menu: its trigger is an item of the outer one.

  import { positioning as place } from "../../../../lib/placement"
  import type { PlacementProps } from "../../../../lib/placement"
  import { PLACEMENT } from "./placement"
  import { SUBMENU_CONTENT, submenuInitialFocus } from "./submenu-focus"
  import type { SubmenuContent } from "./submenu-focus"

  let {
    positioning,
    children,
    ...rest
  }: {
    /** Ark's own placement, over what the content asks for. */
    positioning?: MenuRootProps["positioning"] | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // It renders no element: what a caller passes (`v-model:open` …) goes to Ark's root.

  // The content's `side`, `align` and offsets (Base UI's), placed from here as Ark places a popup.
  let placement = $state<PlacementProps>({})
  setContext(PLACEMENT, placement)
  const locale = useLocaleContext()
  const resolved = $derived.by(() => ({
    ...place(placement, { rtl: locale?.()?.dir === "rtl" }),
    ...positioning,
  }))

  // The focus stays in the menu around it while the pointer opens it (`submenu-focus.ts`).
  const submenu: SubmenuContent = { element: null }
  setContext(SUBMENU_CONTENT, submenu)
  const initialFocusEl = submenuInitialFocus(submenu)
</script>

<!--
  A submenu's content is mounted with its menu's, not when it first opens, so it is there when the
  submenu opens from the keyboard: Ark UI's menu then highlights the first item at once, where for
  a content not yet mounted it waits for the next animation frame, which an engine can run late.
-->
<MenuRoot loopFocus positioning={resolved} {initialFocusEl} {...rest}>
  {@render children?.()}
</MenuRoot>
