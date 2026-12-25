<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { AccordionRootProps } from "@ark-ui/svelte"
  import { untrack } from "svelte"

  import { AccordionRoot } from "@ark-ui/svelte"

  import { accordion } from "../../../../styles/accordion.styles"

  /**
   * Base UI's props, as Ark UI's: `multiple`, and a value that is always a list (`defaultValue`,
   * `value`, `onValueChange` with `{ value }`). An open item closes again when pressed, as Base
   * UI's does (Ark's `collapsible`). Given `value`, the open items are its owner's: a section
   * opened or closed inside shows only once the owner gives it back.
   */
  let {
    defaultValue,
    value,
    onValueChange,
    asChild,
    class: className,
    children,
    ...rest
  }: {
    multiple?: boolean | undefined
    defaultValue?: string[] | undefined
    value?: string[] | undefined
    onValueChange?: ((details: { value: string[] }) => void) | undefined
    asChild?: AccordionRootProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state<string[]>(untrack(() => defaultValue ?? []))
  const current = $derived(value ?? own)
  const change = (next: string[]) => {
    own = next
    onValueChange?.({ value: next })
  }
</script>

<!-- A closed panel leaves the page, as Base UI's does; Ark keeps it while its exit runs. Bound
     through `change`, so Ark UI shows the value this accordion gives it, never one it wrote
     itself. -->
<AccordionRoot
  {...asChild === undefined ? {} : { asChild }}
  data-slot="accordion"
  lazyMount
  unmountOnExit
  collapsible
  {...rest}
  bind:value={() => current, change}
  sx={[accordion.root, className as Sx]}
>
  {@render children?.()}
</AccordionRoot>
