<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Text"> = $props()
  const variant = $derived(props.variant ?? "body")
</script>

{#if variant === "code"}
  <code sx={jsonRender.text({ variant })}>{props.text}</code>
{:else}
  <p sx={jsonRender.text({ variant })}>{props.text}</p>
{/if}
