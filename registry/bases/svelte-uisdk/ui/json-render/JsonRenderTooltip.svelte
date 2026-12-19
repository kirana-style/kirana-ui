<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Tooltip"> = $props()
</script>

<Tooltip>
  <TooltipTrigger>
    {#snippet asChild(trigger)}
      <!-- A focusable trigger takes an interactive role, so its text names it. -->
      <span
        {...trigger()}
        class={trigger().class}
        style={trigger().style}
        role="button"
        tabindex="0"
        sx={jsonRender.hint}
      >
        {props.text}
      </span>
    {/snippet}
  </TooltipTrigger>
  <TooltipContent>{props.content}</TooltipContent>
</Tooltip>
