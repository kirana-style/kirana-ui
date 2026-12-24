<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { inputOtp } from "../../../../styles/input-otp.styles"
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"

  let {
    class: className,
    children: _children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="input-otp-separator"
  role="separator"
  {...rest}
  sx={[inputOtp.separator, className as Sx]}
>
  <IconPlaceholder
    lucide="MinusIcon"
    tabler="IconMinus"
    hugeicons="MinusSignIcon"
    phosphor="MinusIcon"
    remixicon="RiSubtractLine"
  />
</div>
