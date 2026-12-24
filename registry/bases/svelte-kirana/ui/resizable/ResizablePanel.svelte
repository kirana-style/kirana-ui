<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Resizable } from "@kirana-ui/svelte/resizable"
  import { getContext } from "svelte"
  import type { Snippet } from "svelte"

  import { resizable } from "../../../../styles/resizable.styles"
  import { PANELS } from "./context"
  import type { PanelsContext } from "./context"

  /**
   * One of the group's `panels`, by its id: its first size and its limits come from there. The id
   * is not the element's, which several groups on a page would repeat; Kirana Primitives orders the
   * panels by their place.
   */
  let {
    id,
    class: className,
    children,
    ...rest
  }: {
    id: string
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const group = getContext<PanelsContext | undefined>(PANELS)
  const index = $derived(
    group?.panels().findIndex((panel) => panel.id === id) ?? -1
  )
  const entry = $derived(index === -1 ? undefined : group?.panels()[index])
</script>

<Resizable.Panel
  data-slot="resizable-panel"
  defaultSize={index === -1 ? undefined : group?.defaultSize()?.[index]}
  minSize={entry?.minSize}
  maxSize={entry?.maxSize}
  {...rest}
  sx={[resizable.panelKirana, className as Sx]}
>
  <div sx={resizable.panelContentKirana}>{@render children?.()}</div>
</Resizable.Panel>
