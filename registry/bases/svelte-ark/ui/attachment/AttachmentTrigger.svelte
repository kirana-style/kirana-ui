<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { PropsFn } from "@ark-ui/svelte"

  import { Ark } from "@ark-ui/svelte"

  import { attachment } from "../../../../styles/attachment.styles"

  let {
    asChild,
    type,
    class: className,
    children,
    ...rest
  }: {
    type?: "button" | "submit" | "reset" | undefined
    asChild?: Snippet<[PropsFn<"button">]> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<Ark
  as="button"
  data-slot="attachment-trigger"
  type={asChild ? type : (type ?? "button")}
  {...rest}
  sx={[attachment.trigger, className as Sx]}
  {...asChild === undefined ? {} : { asChild }}
>
  {@render children?.()}
</Ark>
