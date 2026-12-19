<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import { Spinner } from "../spinner"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Spinner"> = $props()
</script>

<div sx={jsonRender.inline}>
  <Spinner sx={jsonRender.spinner({ size: props.size ?? "md" })} />
  {#if props.label}
    <span sx={jsonRender.muted}>{props.label}</span>
  {/if}
</div>
