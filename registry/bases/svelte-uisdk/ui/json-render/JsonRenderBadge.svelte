<script lang="ts">
  import { Badge } from "../badge"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Badge"> = $props()
</script>

<Badge variant={props.variant ?? "default"}>{props.text}</Badge>
