<script lang="ts">
  import { Progress, ProgressLabel, ProgressValue } from "../progress"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Progress"> = $props()
  // A share of 100, which the progress shows: `value` out of `max`.
  const percent = $derived(
    Math.min(100, Math.max(0, (props.value / (props.max || 100)) * 100))
  )
</script>

<Progress value={percent}>
  {#if props.label}
    <ProgressLabel>{props.label}</ProgressLabel>
    <ProgressValue />
  {/if}
</Progress>
