<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { AvatarImageProps } from "@ark-ui/svelte"

  import { AvatarImage } from "@ark-ui/svelte"

  import { avatar } from "../../../../styles/avatar.styles"

  let {
    asChild,
    class: className,
    ...rest
  }: {
    asChild?: AvatarImageProps["asChild"] | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<AvatarImage
  {...asChild === undefined ? {} : { asChild }}
  data-slot="avatar-image"
  {...rest}
  sx={[avatar.image, className as Sx]}
/>
