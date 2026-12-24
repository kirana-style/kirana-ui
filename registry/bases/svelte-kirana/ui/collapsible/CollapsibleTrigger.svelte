<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Collapsible } from "@kirana-ui/svelte/collapsible"

  import { propsFn } from "../../../../lib/svelte/as-child"
  import type { AsChild } from "../../../../lib/svelte/as-child"

  // `asChild`, as Svelte's Ark UI parts take it: a snippet given the trigger's props as a function.
  let {
    asChild,
    class: className,
    children,
    ...rest
  }: {
    asChild?: AsChild<"button"> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

{#snippet bridge({ props }: { props: Record<string, unknown> })}
  {@render asChild?.(propsFn({ type: "button", ...props }))}
{/snippet}

<Collapsible.Trigger
  data-slot="collapsible-trigger"
  {...rest}
  child={asChild ? bridge : undefined}
  sx={className as Sx}
>
  {@render children?.()}
</Collapsible.Trigger>
