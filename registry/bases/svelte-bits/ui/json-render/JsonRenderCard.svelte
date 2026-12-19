<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "../card"
  import type { ElementProps } from "./context.svelte"

  let { props, children }: ElementProps<"Card"> = $props()
</script>

<Card
  sx={jsonRender.card({
    maxWidth: props.maxWidth ?? "full",
    centered: props.centered ? "true" : "false",
  })}
>
  {#if props.title || props.description}
    <CardHeader>
      {#if props.title}
        <CardTitle>{props.title}</CardTitle>
      {/if}
      {#if props.description}
        <CardDescription>{props.description}</CardDescription>
      {/if}
    </CardHeader>
  {/if}
  <CardContent sx={jsonRender.cardContent}>
    {@render children?.()}
  </CardContent>
</Card>
