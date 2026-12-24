<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { PropsFn } from "@ark-ui/svelte"

  import { Ark } from "@ark-ui/svelte"

  import { breadcrumb } from "../../../../styles/breadcrumb.styles"

  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: Snippet<[PropsFn<"a">]> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Ark
  as="a"
  data-slot="breadcrumb-link"
  {...rest}
  sx={[breadcrumb.link, className as Sx]}
  {...asChild === undefined ? {} : { asChild }}
>
  {@render children?.()}
</Ark>
