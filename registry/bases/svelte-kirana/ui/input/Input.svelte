<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue, HTMLInputAttributes } from "svelte/elements"
  import { Input } from "@kirana-ui/svelte/input"

  import { input } from "../../../../styles/input.styles"

  /**
   * Kirana Primitives' input. `bind:value`, as on a native one, which Vue's `v-model` is; a number is
   * written as its text, which is what the input holds.
   */
  let {
    value = $bindable(),
    class: className,
    ...rest
  }: Omit<HTMLInputAttributes, "class" | "value"> & {
    value?: string | number | undefined
    class?: ClassValue | null | undefined
  } = $props()
</script>

<Input
  data-slot="input"
  {...rest}
  value={value === undefined || value === null ? undefined : String(value)}
  onValueChange={(next: string) => (value = next)}
  sx={[input, className as Sx]}
/>
