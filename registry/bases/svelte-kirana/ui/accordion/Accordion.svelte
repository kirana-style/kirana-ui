<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Accordion } from "@kirana-ui/svelte/accordion"
  import { untrack } from "svelte"

  import { accordion } from "../../../../styles/accordion.styles"

  /**
   * Base UI's props, as Svelte's Ark UI part takes them: `multiple`, and a value that is always a
   * list (`defaultValue`, `value`, `onValueChange` with `{ value }`). Given `value`, the open items
   * are its owner's: a section opened or closed inside shows only once the owner gives it back.
   */
  let {
    multiple = false,
    defaultValue,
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

  let own = $state<string[]>(untrack(() => defaultValue ?? []))
  const current = $derived(value ?? own)
  const change = (next: unknown[]) => {
    const list = next as string[]
    own = list
    onValueChange?.({ value: list })
  }
</script>

<!-- Bound through `change`: the root writes the value it opens or closes to, and a value it is
     only given stops following the owner's once it has written it. -->
<Accordion.Root
  data-slot="accordion"
  {multiple}
  {...rest}
  bind:value={() => current, change}
  sx={[accordion.root, className as Sx]}
>
  {@render children?.()}
</Accordion.Root>
