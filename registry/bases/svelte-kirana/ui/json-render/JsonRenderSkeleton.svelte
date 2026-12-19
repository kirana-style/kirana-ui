<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import { Skeleton } from "../skeleton"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Skeleton"> = $props()

  // A component takes its style as one string, where a `;` in a model's length would start a
  // declaration of its own: such a length is dropped for the default.
  const length = (value: string | null | undefined, fallback: string) =>
    value && !value.includes(";") ? value : fallback
</script>

<Skeleton
  sx={props.rounded ? jsonRender.round : undefined}
  style={`width: ${length(props.width, "100%")}; height: ${length(props.height, "1.25rem")}`}
/>
