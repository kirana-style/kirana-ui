<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Image"> = $props()
</script>

{#if props.src}
  <img
    src={props.src}
    alt={props.alt}
    width={props.width ?? undefined}
    height={props.height ?? undefined}
    sx={jsonRender.image}
  />
{:else}
  <div
    role="img"
    aria-label={props.alt}
    sx={jsonRender.imagePlaceholder}
    style:width={`${props.width ?? 80}px`}
    style:height={`${props.height ?? 60}px`}
  >
    {props.alt}
  </div>
{/if}
