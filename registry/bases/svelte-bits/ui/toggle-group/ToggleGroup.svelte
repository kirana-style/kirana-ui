<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import { ToggleGroup } from "bits-ui"
  import { setContext, untrack } from "svelte"
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { toggleGroup } from "../../../../styles/toggle-group.styles"
  import type { toggle } from "../../../../styles/toggle.styles"
  import { TOGGLE_GROUP } from "./context"
  import type { ToggleGroupContext } from "./context"

  type ToggleVariants = NonNullable<Parameters<typeof toggle>[0]>

  /**
   * Bits UI's toggle group, taking Svelte's Ark UI part's props: `multiple`, and a value that is
   * always a list (`defaultValue`, `value` or `bind:value`, `onValueChange` with `{ value }`). Bits'
   * single group takes one value, so the list's first goes in and comes back out as a list. Given
   * `value`, the pressed items are its owner's: with `onValueChange`, a press shows once the owner
   * gives the value back (a handler that keeps its value refuses it), and without one it is
   * written to `bind:value`. A caller's `dir` lands on the root, which Bits' roving focus reads.
   */
  let {
    variant,
    size,
    spacing = 2,
    orientation = "horizontal",
    multiple = false,
    defaultValue,
    value = $bindable(),
    onValueChange,
    class: className,
    children,
    ...rest
  }: {
    variant?: ToggleVariants["variant"] | undefined
    size?: ToggleVariants["size"] | undefined
    spacing?: number | undefined
    orientation?: "horizontal" | "vertical" | undefined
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
  const change = (next: string | string[]) => {
    const list = Array.isArray(next) ? next : next ? [next] : []
    if (value === undefined) own = list
    onValueChange?.({ value: list })
    if (value !== undefined && onValueChange === undefined) value = list
  }

  setContext<ToggleGroupContext>(TOGGLE_GROUP, {
    get variant() {
      return variant
    },
    get size() {
      return size
    },
    get spacing() {
      return spacing
    },
  })
</script>

<!-- The gap, in steps of 0.25rem, as upstream hands it down. Bound through `change`, so Bits shows
     the value this group gives it, never one it wrote itself. -->
{#if multiple}
  <ToggleGroup.Root
    type="multiple"
    data-slot="toggle-group"
    data-variant={variant}
    data-size={size}
    data-spacing={spacing}
    {orientation}
    style={`--gap: ${spacing}`}
    {...rest}
    bind:value={() => current, change}
    sx={[toggleGroup.root, className as Sx]}
  >
    {@render children?.()}
  </ToggleGroup.Root>
{:else}
  <ToggleGroup.Root
    type="single"
    data-slot="toggle-group"
    data-variant={variant}
    data-size={size}
    data-spacing={spacing}
    {orientation}
    style={`--gap: ${spacing}`}
    {...rest}
    bind:value={() => current[0] ?? "", change}
    sx={[toggleGroup.root, className as Sx]}
  >
    {@render children?.()}
  </ToggleGroup.Root>
{/if}
