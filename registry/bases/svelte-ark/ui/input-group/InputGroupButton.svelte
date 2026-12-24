<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { inputGroup } from "../../../../styles/input-group.styles"
  import { Button } from "../button"

  let {
    type = "button",
    variant = "ghost",
    size = "xs",
    class: className,
    children,
    ...rest
  }: {
    type?: "button" | "submit" | "reset" | undefined
    variant?:
      | "default"
      | "outline"
      | "secondary"
      | "ghost"
      | "destructive"
      | "link"
      | undefined
    size?: ButtonOptions["size"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  type ButtonOptions = NonNullable<Parameters<typeof inputGroup.button>[0]>
</script>

<Button
  {type}
  data-size={size}
  {variant}
  {...rest}
  sx={[inputGroup.button({ size }), className as Sx]}
>
  {@render children?.()}
</Button>
