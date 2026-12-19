<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Heading"> = $props()
  const level = $derived(props.level ?? "h2")
</script>

<!-- Each level written out: `sx` applies to an element the compiler can see. -->
{#if level === "h1"}
  <h1 sx={jsonRender.heading({ level })}>{props.text}</h1>
{:else if level === "h3"}
  <h3 sx={jsonRender.heading({ level })}>{props.text}</h3>
{:else if level === "h4"}
  <h4 sx={jsonRender.heading({ level })}>{props.text}</h4>
{:else}
  <h2 sx={jsonRender.heading({ level })}>{props.text}</h2>
{/if}
