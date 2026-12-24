<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { inputOtp } from "../../../../styles/input-otp.styles"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<div
  data-slot="input-otp-group"
  {...rest}
  sx={[inputOtp.group, className as Sx]}
>
  {@render children?.()}
</div>
