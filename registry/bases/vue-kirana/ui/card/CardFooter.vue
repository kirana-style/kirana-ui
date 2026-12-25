<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { card } from "../../../../styles/card.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <div data-slot="card-footer" v-bind="attrs" :sx="[card.footer, sx]">
    <slot />
  </div>
</template>
