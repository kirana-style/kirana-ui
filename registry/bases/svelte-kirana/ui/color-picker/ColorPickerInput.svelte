<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { ColorPickerInputChannel } from "@kirana-ui/svelte"
  import { ColorPicker } from "@kirana-ui/svelte/color-picker"

  import { colorPicker } from "../../../../styles/color-picker.styles"
  import { input } from "../../../../styles/input.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  /** A channel's input, with the Input's chrome, named for its channel unless given a label. */
  let {
    channel,
    "aria-label": ariaLabel,
    class: className,
    ...rest
  }: {
    channel: ColorPickerInputChannel
    "aria-label"?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("colorPicker")
</script>

<ColorPicker.ChannelInput
  data-slot="color-picker-input"
  {channel}
  aria-label={ariaLabel ?? labels()[channel]}
  {...rest}
  sx={[input, colorPicker.input, className as Sx]}
/>
