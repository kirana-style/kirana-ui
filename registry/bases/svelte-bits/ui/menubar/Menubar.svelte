<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Menubar } from "bits-ui"

  import { menubar } from "../../../../styles/menubar.styles"
  import { useDirection } from "../direction/context"

  /**
   * Bits UI's menubar: a row of menus, each `MenubarMenu` inside one of its items. `value` is the
   * open menu's, bound or with `onValueChange`, as Bits' root takes it. Its arrow keys follow the
   * direction around it, which Bits reads from its `dir`.
   */
  let {
    value = $bindable(""),
    onValueChange,
    loop,
    class: className,
    children,
    ...rest
  }: {
    value?: string | undefined
    onValueChange?: ((value: string) => void) | undefined
    loop?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const direction = useDirection()
  const dir = $derived(direction().dir)
</script>

<Menubar.Root
  data-slot="menubar"
  bind:value
  {dir}
  {...onValueChange === undefined ? {} : { onValueChange }}
  {...loop === undefined ? {} : { loop }}
  {...rest}
  sx={[menubar.root, className as Sx]}
>
  {@render children?.()}
</Menubar.Root>
