<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { Button } from "../button"
  import type { button } from "../../../../styles/button.styles"

  let {
    isActive = false,
    size = "icon",
    class: className,
    children,
    ...rest
  }: {
    isActive?: boolean | undefined
    size?: ButtonVariants["size"] | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  // A page's link is an `<a>` given an `href`, and without one a button, which goes nowhere and
  // still takes focus, drawn the same.
  const tag = $derived(rest.href === undefined ? "button" : "a")
</script>

<Button
  variant={isActive ? "outline" : "ghost"}
  {size}
  labelText={false}
  sx={className as Sx}
>
  {#snippet asChild(props)}
    <svelte:element
      this={tag}
      {...props()}
      type={tag === "button" ? "button" : undefined}
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive || undefined}
      {...rest}
    >
      {@render children?.()}
    </svelte:element>
  {/snippet}
</Button>
