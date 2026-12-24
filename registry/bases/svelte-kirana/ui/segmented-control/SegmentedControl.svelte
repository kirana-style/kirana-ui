<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ChangeDetails } from "@kirana-ui/svelte"
  import { SegmentedControl } from "@kirana-ui/svelte/segmented-control"
  import { setContext } from "svelte"
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { segmentedControl } from "../../../../styles/segmented-control.styles"
  import { tabs } from "../../../../styles/tabs.styles"
  import { SEGMENTED_CONTROL } from "./context"
  import type { SegmentedControlContext, SegmentedControlSize } from "./context"

  /**
   * One value chosen from a few, on Kirana Primitives' segmented control: a radio group whose
   * chosen surface slides to a new choice, with `value` (or `bind:value`) or `defaultValue`, read
   * once. Its other props are the primitive's (`disabled`, `readOnly`, `name`, `required`,
   * `loopFocus`).
   */
  let {
    size = "default",
    value = $bindable(),
    defaultValue,
    onValueChange,
    class: className,
    children,
    ...rest
  }: {
    size?: SegmentedControlSize | undefined
    value?: string | null | undefined
    defaultValue?: string | null | undefined
    onValueChange?:
      | ((value: string, details: ChangeDetails) => void)
      | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  setContext<SegmentedControlContext>(SEGMENTED_CONTROL, {
    get size() {
      return size
    },
  })
</script>

<SegmentedControl.Root
  data-slot="segmented-control"
  data-size={size}
  {...rest}
  bind:value
  {defaultValue}
  onValueChange={(next: string | null, details: ChangeDetails) =>
    // `null` only when a form's reset takes the control back to none.
    onValueChange?.(next as string, details)
  }
  sx={[tabs.list, tabs.listDefault, segmentedControl.root, className as Sx]}
>
  <SegmentedControl.Indicator
    data-slot="segmented-control-indicator"
    sx={segmentedControl.indicator}
  />
  {@render children?.()}
</SegmentedControl.Root>
