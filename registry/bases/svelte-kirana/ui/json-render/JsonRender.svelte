<script lang="ts">
  /**
   * A spec rendered with the catalog's components: its state starts as the spec's own (`state`), and
   * `handlers` answer the actions an app adds. While `loading`, the elements still to arrive are
   * left out.
   */
  import type { Spec } from "@json-render/core"
  import { JsonUIProvider, Renderer } from "@json-render/svelte"
  import type { JSONUIProviderProps } from "@json-render/svelte"

  import { jsonRender } from "../../../../styles/json-render.styles"
  import { registry } from "./registry"

  let {
    spec,
    loading = false,
    ...provider
  }: Omit<JSONUIProviderProps, "registry" | "children"> & {
    spec: Spec | null
    loading?: boolean | undefined
  } = $props()
</script>

<JsonUIProvider
  {registry}
  {...spec?.state === undefined ? {} : { initialState: spec.state }}
  {...provider}
>
  <div data-slot="json-render" sx={jsonRender.surface}>
    <Renderer {spec} {registry} {loading} />
  </div>
</JsonUIProvider>
