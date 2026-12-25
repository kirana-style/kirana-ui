<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { sidebar } from "../../../../styles/sidebar.styles"
import { useSidebar } from "./context"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The rail's name and tooltip: "Toggle Sidebar". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const { toggleSidebar } = useSidebar()
const labels = useLabels("sidebar")
</script>

<template>
  <button
    data-sidebar="rail"
    data-slot="sidebar-rail"
    :aria-label="label ?? labels.toggle"
    tabindex="-1"
    :title="label ?? labels.toggle"
    v-bind="attrs"
    :sx="[sidebar.rail, sx]"
    @click="toggleSidebar"
  />
</template>
