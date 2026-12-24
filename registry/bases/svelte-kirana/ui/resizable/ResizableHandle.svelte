<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Resizable } from "@kirana-ui/svelte/resizable"

  import { resizable } from "../../../../styles/resizable.styles"

  /**
   * Kirana Primitives' handle, which never shrinks. `id` names the two panels it sits between on the Ark
   * UI parts (`"a:b"`); Kirana Primitives' handle knows them by its place, so it is declared and left out.
   */
  let {
    id: _id,
    withHandle = false,
    class: className,
    ...rest
  }: {
    id?: `${string}:${string}` | undefined
    withHandle?: boolean | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Resizable.Handle
  data-slot="resizable-handle"
  {...rest}
  sx={[resizable.handle, resizable.handleKirana, className as Sx]}
>
  {#if withHandle}
    <div sx={resizable.grip}></div>
  {/if}
</Resizable.Handle>
