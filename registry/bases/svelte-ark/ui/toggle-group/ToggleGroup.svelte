<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import { ToggleGroupRoot } from "@ark-ui/svelte"
  import type { ToggleGroupRootProps } from "@ark-ui/svelte"
  import { setContext, untrack } from "svelte"
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { toggleGroup } from "../../../../styles/toggle-group.styles"
  import type { toggle } from "../../../../styles/toggle.styles"
  import { TOGGLE_GROUP } from "./context"
  import type { ToggleGroupContext } from "./context"

  type ToggleVariants = NonNullable<Parameters<typeof toggle>[0]>

  /**
   * Ark UI's toggle group: `multiple`, and a value that is always a list (`defaultValue`, `value`
   * or `bind:value`, `onValueChange` with `{ value }`). Given `value`, the pressed items are its
   * owner's: with `onValueChange`, a press shows once the owner gives the value back (a handler
   * that keeps its value refuses it), and without one it is written to `bind:value`.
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
    asChild,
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
    asChild?: ToggleGroupRootProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state<string[]>(untrack(() => defaultValue ?? []))
  const current = $derived(value ?? own)
  const change = (next: string[]) => {
    if (value === undefined) own = next
    onValueChange?.({ value: next })
    if (value !== undefined && onValueChange === undefined) value = next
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

<!-- The gap, in steps of 0.25rem, as upstream hands it down. Bound through `change`, so Ark UI
     shows the value this group gives it, never one it wrote itself. -->
<ToggleGroupRoot
  {...asChild === undefined ? {} : { asChild }}
  data-slot="toggle-group"
  data-variant={variant}
  data-size={size}
  data-spacing={spacing}
  data-orientation={orientation}
  {orientation}
  {multiple}
  style={`--gap: ${spacing}`}
  {...rest}
  bind:value={() => current, change}
  sx={[toggleGroup.root, className as Sx]}
>
  {@render children?.()}
</ToggleGroupRoot>
