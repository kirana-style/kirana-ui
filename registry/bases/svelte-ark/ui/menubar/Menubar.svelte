<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { setContext } from "svelte"
  import type { Snippet } from "svelte"

  import { menubar } from "../../../../styles/menubar.styles"
  import { MENUBAR, MenubarBar } from "./bar"

  // The registry's own bar around Ark UI's menus (`bar.ts`), as Base UI's menubar is. Base UI's
  // arrow keys go round from the last menu to the first, unless `loopFocus` is off.
  let {
    loopFocus = true,
    class: className,
    children,
    ...rest
  }: {
    loopFocus?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const bar = new MenubarBar()
  setContext(MENUBAR, bar)
  $effect(() => {
    bar.loopFocus = loopFocus
  })
</script>

<div
  data-slot="menubar"
  role="menubar"
  aria-orientation="horizontal"
  data-orientation="horizontal"
  {@attach (element) => bar.attach(element)}
  {...rest}
  sx={[menubar.root, className as Sx]}
>
  {@render children?.()}
</div>
