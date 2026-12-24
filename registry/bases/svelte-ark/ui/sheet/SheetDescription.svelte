<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { DialogDescription } from "@ark-ui/svelte"

  import { sheet } from "../../../../styles/sheet.styles"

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

<!-- A paragraph, as Base UI's description. -->
<DialogDescription>
  {#snippet asChild(props)}
    <p
      {...props()}
      class={props().class}
      style={props().style}
      data-slot="sheet-description"
      {...rest}
      sx={[sheet.description, className as Sx]}
    >
      {@render children?.()}
    </p>
  {/snippet}
</DialogDescription>
