<script setup lang="ts">
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"
import { useSidebar } from "./context"

const { label } = defineProps<{
  /** The trigger's name, which a screen reader announces: "Toggle Sidebar". */
  label?: string | undefined
}>()
const { toggleSidebar } = useSidebar()
const labels = useLabels("sidebar")
</script>

<template>
  <Button
    data-sidebar="trigger"
    data-slot="sidebar-trigger"
    variant="ghost"
    size="icon-sm"
    @click="toggleSidebar"
  >
    <IconPlaceholder
      lucide="PanelLeftIcon"
      tabler="IconLayoutSidebar"
      hugeicons="SidebarLeftIcon"
      phosphor="SidebarIcon"
      remixicon="RiSideBarLine"
    />
    <span :sx="visuallyHidden">{{ label ?? labels.toggle }}</span>
  </Button>
</template>
