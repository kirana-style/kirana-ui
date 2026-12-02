<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { trace } from "../../../../styles/trace.styles"
import { Collapsible } from "../collapsible"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
// Its content keeps itself in the page while closed (`keepMounted`, on Kirana Primitives' panel as on
// Base UI's), so the root needs nothing of it.
</script>

<template>
  <Collapsible
    data-slot="trace-collapsible"
    v-bind="attrs"
    :sx="[trace.collapsible, sx]"
  >
    <slot />
  </Collapsible>
</template>
