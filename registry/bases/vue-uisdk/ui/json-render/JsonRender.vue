<script setup lang="ts">
/**
 * A spec rendered with the catalog's components: its state starts as the spec's own (`state`), and
 * `handlers` answer the actions an app adds. While `loading`, the elements still to arrive are left
 * out.
 */
import type { Spec } from "@json-render/core"
import { JSONUIProvider, Renderer } from "@json-render/vue"

import { jsonRender } from "../../../../styles/json-render.styles"
import { registry } from "./registry"

const {
  spec,
  loading = false,
  handlers,
} = defineProps<{
  spec: Spec | null
  loading?: boolean | undefined
  handlers?:
    | Record<string, (params: Record<string, unknown>) => unknown>
    | undefined
}>()
</script>

<template>
  <JSONUIProvider
    :registry="registry"
    v-bind="{
      ...(spec?.state ? { initialState: spec.state } : {}),
      ...(handlers === undefined ? {} : { handlers }),
    }"
  >
    <div data-slot="json-render" :sx="jsonRender.surface">
      <Renderer :spec="spec" :registry="registry" :loading="loading" />
    </div>
  </JSONUIProvider>
</template>
