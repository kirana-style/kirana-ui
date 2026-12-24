<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Avatar } from "@kirana-ui/svelte/avatar"

  import { avatar } from "../../../../styles/avatar.styles"

  let {
    size = "default",
    class: className,
    children,
    ...rest
  }: {
    size?: "default" | "sm" | "lg" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Avatar.Root
  data-slot="avatar"
  data-size={size}
  {...rest}
  sx={[avatar.root, className as Sx]}
>
  {@render children?.()}
</Avatar.Root>
