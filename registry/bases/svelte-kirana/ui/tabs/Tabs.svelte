<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Tabs } from "@kirana-ui/svelte/tabs"
  import { untrack } from "svelte"

  import { tabs } from "../../../../styles/tabs.styles"

  /** Bits UI's tabs, taking Svelte's Ark UI parts' props: `value`, `defaultValue`, `onValueChange` with `{ value }`. */
  let {
    defaultValue,
    value,
    onValueChange,
    class: className,
    children,
    ...rest
  }: {
    defaultValue?: string | undefined
    value?: string | undefined
    onValueChange?: ((details: { value: string }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state(untrack(() => defaultValue ?? ""))
</script>

<Tabs.Root
  data-slot="tabs"
  {...rest}
  value={value ?? own}
  onValueChange={(next) => {
    own = next
    onValueChange?.({ value: next })
  }}
  sx={[tabs.root, className as Sx]}
>
  {@render children?.()}
</Tabs.Root>
