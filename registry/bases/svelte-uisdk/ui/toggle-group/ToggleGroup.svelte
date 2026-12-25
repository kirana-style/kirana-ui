<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { setContext } from "svelte"
  import { ToggleGroup } from "@ui-sdk/svelte/toggle"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { toggleGroup } from "../../../../styles/toggle-group.styles"
  import type { toggle } from "../../../../styles/toggle.styles"
  import { TOGGLE_GROUP } from "./context"
  import type { ToggleGroupContext } from "./context"

  type ToggleVariants = NonNullable<Parameters<typeof toggle>[0]>

  /**
   * ui-sdk's toggle group, taking Svelte's Ark UI parts' props: `value` (or `bind:value`) and
   * `defaultValue` as a list, `multiple`, and `onValueChange` called with `{ value }`; ui-sdk's
   * own `deselectable` passes on. Given `value`, the pressed items are its owner's: with
   * `onValueChange`, a press shows once the owner gives the value back (a handler that keeps its
   * value refuses it), and without one it is written to `bind:value`. Its items read the variant,
   * size and gap from it.
   */
  let {
    variant,
    size,
    spacing = 2,
    orientation = "horizontal",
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
    deselectable?: boolean | undefined
    defaultValue?: string[] | undefined
    value?: string[] | undefined
    onValueChange?: ((details: { value: string[] }) => void) | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  // ui-sdk writes the value it is only given once the callback has not changed it, which would
  // show a press the owner refused: given `value`, the change is cancelled there, and the group
  // follows `value` alone.
  const change = (next: string[], details: { cancel: () => void }) => {
    onValueChange?.({ value: next })
    if (value === undefined) return
    if (onValueChange === undefined) value = next
    details.cancel()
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

<!-- The gap, in steps of 0.25rem, as upstream hands it down. -->
<UisdkPart
  part={ToggleGroup}
  slotName="toggle-group"
  data-variant={variant}
  data-size={size}
  data-spacing={spacing}
  data-orientation={orientation}
  {orientation}
  style={`--gap: ${spacing}`}
  {...rest}
  {value}
  onValueChange={change}
  sx={[toggleGroup.root, className as Sx]}
>
  {@render children?.()}
</UisdkPart>
