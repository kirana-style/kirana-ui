<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import type { ElementProps } from "./context.svelte"

  let { props, on }: ElementProps<"Link"> = $props()

  function press(event: MouseEvent) {
    const handle = on("press")
    if (handle.shouldPreventDefault) event.preventDefault()
    handle.emit()
  }
</script>

<a href={props.href} sx={jsonRender.link} onclick={press}>{props.label}</a>
