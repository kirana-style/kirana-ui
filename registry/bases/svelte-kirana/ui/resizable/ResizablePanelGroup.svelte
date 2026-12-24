<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Resizable } from "@kirana-ui/svelte/resizable"
  import { getContext, setContext } from "svelte"
  import type { Snippet } from "svelte"

  import { resizable } from "../../../../styles/resizable.styles"
  import { PANELS } from "./context"
  import type { PanelEntry, PanelsContext } from "./context"

  /**
   * Kirana Primitives' resizable group, with Svelte's Ark UI parts' props: the panels by id (`panels`,
   * each with its limits) and their shares in order (`defaultSize`), which each panel reads by its
   * id. `onResize` gets the sizes as `details.size`, the Ark UI parts' shape.
   */
  let {
    panels,
    defaultSize,
    orientation = "horizontal",
    onResize,
    class: className,
    children,
    ...rest
  }: {
    panels: PanelEntry[]
    defaultSize?: number[] | undefined
    orientation?: "horizontal" | "vertical" | undefined
    onResize?: ((details: { size: number[] }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // Inside another group's panel: the outer group's panels are there to find.
  const nested = getContext<PanelsContext | undefined>(PANELS) !== undefined
  setContext<PanelsContext>(PANELS, {
    panels: () => panels,
    defaultSize: () => defaultSize,
  })
</script>

<Resizable.Group
  data-slot="resizable-panel-group"
  {orientation}
  onSizesChange={(sizes: number[]) => onResize?.({ size: sizes })}
  {...rest}
  sx={[
    resizable.group,
    resizable.groupKirana,
    nested && resizable.groupNestedKirana,
    className as Sx,
  ]}
>
  {@render children?.()}
</Resizable.Group>
