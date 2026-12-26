<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { ColorPicker } from "@kirana-ui/svelte/color-picker"

  import { colorPicker } from "../../../../styles/color-picker.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  let {
    "aria-label": ariaLabel,
    "aria-roledescription": roleDescription,
    class: className,
    ...rest
  }: {
    "aria-label"?: string | undefined
    "aria-roledescription"?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("colorPicker")
</script>

<ColorPicker.AreaThumb
  data-slot="color-picker-area-thumb"
  aria-label={ariaLabel ?? labels().area}
  aria-roledescription={roleDescription ?? labels().areaThumb}
  {...rest}
  sx={[colorPicker.areaThumb, className as Sx]}
/>
