<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { getContext } from "svelte"
  import type { Snippet } from "svelte"
  import { Portal, HoverCardContent, HoverCardPositioner } from "@ark-ui/svelte"

  import { hoverCard } from "../../../../styles/hover-card.styles"
  import { popupMotion } from "../../../../styles/overlay.styles"
  import { PLACEMENT } from "./placement"

  let {
    side = "bottom",
    sideOffset = 4,
    align = "center",
    alignOffset = 4,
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
</script>

<Portal>
  <HoverCardPositioner sx={hoverCard.positioner}>
    <HoverCardContent
      data-slot="hover-card-content"
      {...rest}
      sx={[popupMotion, hoverCard.content, className as Sx]}
    >
      {@render children?.()}
    </HoverCardContent>
  </HoverCardPositioner>
</Portal>
