<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import type { ElementProps } from "./context.svelte"

  let { props, children }: ElementProps<"Stack"> = $props()
  const direction = $derived(props.direction ?? "vertical")
</script>

<div
  sx={jsonRender.stack({
    direction,
    gap: props.gap ?? "md",
    align: props.align ?? (direction === "vertical" ? "stretch" : "center"),
    justify: props.justify ?? "start",
  })}
>
  {@render children?.()}
</div>
