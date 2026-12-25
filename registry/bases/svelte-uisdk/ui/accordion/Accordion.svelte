<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Accordion } from "@ui-sdk/svelte/accordion"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { accordion } from "../../../../styles/accordion.styles"

  /**
   * ui-sdk's accordion, taking Svelte's Ark UI parts' props: `value`, `defaultValue`, `multiple`,
   * and `onValueChange` called with `{ value }`. Given `value`, the open items are its owner's: a
   * section opened or closed inside shows only once the owner gives it back.
   */
  let {
    value,
    onValueChange,
    class: className,
    children,
    ...rest
  }: {
    multiple?: boolean | undefined
    defaultValue?: string[] | undefined
    value?: string[] | undefined
    onValueChange?: ((details: { value: string[] }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // ui-sdk writes the value it is only given once the callback has not changed it, which would
  // show a section the owner kept as it was: given `value`, the change is cancelled there, and the
  // accordion follows `value` alone.
  const change = (next: string[] | null, details: { cancel: () => void }) => {
    onValueChange?.({ value: next as string[] })
    if (value !== undefined) details.cancel()
  }
</script>

<UisdkPart
  part={Accordion}
  slotName="accordion"
  {...rest}
  {value}
  onValueChange={change}
  sx={[accordion.root, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
