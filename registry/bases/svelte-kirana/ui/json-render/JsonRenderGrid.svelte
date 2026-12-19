<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import type { ElementProps } from "./context.svelte"

  let { props, children }: ElementProps<"Grid"> = $props()
  const columns = $derived(
    String(Math.max(1, Math.min(6, Math.round(props.columns ?? 1)))) as
      | "1"
      | "2"
      | "3"
      | "4"
      | "5"
      | "6"
  )
</script>

<div sx={jsonRender.grid({ columns, gap: props.gap ?? "md" })}>
  {@render children?.()}
</div>
