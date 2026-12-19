<script lang="ts">
  import { Separator } from "../separator"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Separator"> = $props()
</script>

<Separator orientation={props.orientation ?? "horizontal"} />
