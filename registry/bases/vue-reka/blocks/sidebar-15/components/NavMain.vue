<script setup lang="ts">
import Sidebar15Icon from "./Sidebar15Icon.vue"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../../ui/sidebar"

const { items } = defineProps<{
  items: {
    title: string
    url: string
    icon: {
      lucide: string
      tabler: string
      hugeicons: string
      phosphor: string
      remixicon: string
    }
    isActive?: boolean | undefined
  }[]
}>()
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem v-for="item in items" :key="item.title">
      <SidebarMenuButton :is-active="item.isActive" as-child>
        <a :href="item.url">
          <Sidebar15Icon v-if="item.icon" :icon="item.icon" />
          <span>
            {{ item.title }}
          </span>
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
