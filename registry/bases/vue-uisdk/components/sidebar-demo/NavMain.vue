<script setup lang="ts">
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "../../ui/sidebar"
import { css } from "@kirana-style/core"
import { duration, easing } from "../../../../core/scales"
import { collapsibleScope, OPEN } from "../../../../styles/collapsible.styles"

const styles = {
  navMainIconPlaceholder: css({
    marginLeft: "auto",
    transitionDuration: duration[200],
    transitionProperty: "transform, translate, scale, rotate",
    transitionTimingFunction: easing.inOut,
    rotate: { [OPEN.uisdk]: "90deg" },
  }),
}

const { items } = defineProps<{
  items: {
    title: string
    url: string
    icon?:
      | {
          lucide: string
          tabler: string
          hugeicons: string
          phosphor: string
          remixicon: string
        }
      | undefined
    isActive?: boolean | undefined
    items?:
      | {
          title: string
          url: string
        }[]
      | undefined
  }[]
}>()
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel> Platform </SidebarGroupLabel>
    <SidebarMenu>
      <Collapsible
        v-for="item in items"
        :key="item.title"
        :default-open="item.isActive"
        :sx="collapsibleScope.anchor"
      >
        <SidebarMenuItem>
          <CollapsibleTrigger as-child>
            <SidebarMenuButton :tooltip="item.title">
              <template v-if="item.icon">
                <IconPlaceholder
                  v-if="item.icon.lucide === 'TerminalSquareIcon'"
                  lucide="TerminalSquareIcon"
                  tabler="IconTerminal2"
                  hugeicons="ComputerTerminalIcon"
                  phosphor="TerminalIcon"
                  remixicon="RiTerminalBoxLine"
                />
                <IconPlaceholder
                  v-else-if="item.icon.lucide === 'BotIcon'"
                  lucide="BotIcon"
                  tabler="IconRobot"
                  hugeicons="RoboticIcon"
                  phosphor="RobotIcon"
                  remixicon="RiRobotLine"
                />
                <IconPlaceholder
                  v-else-if="item.icon.lucide === 'BookOpenIcon'"
                  lucide="BookOpenIcon"
                  tabler="IconBook"
                  hugeicons="BookOpen02Icon"
                  phosphor="BookOpenIcon"
                  remixicon="RiBookOpenLine"
                />
                <IconPlaceholder
                  v-else-if="item.icon.lucide === 'Settings2Icon'"
                  lucide="Settings2Icon"
                  tabler="IconSettings"
                  hugeicons="Settings05Icon"
                  phosphor="GearIcon"
                  remixicon="RiSettingsLine"
                />
              </template>
              <span>
                {{ item.title }}
              </span>
              <IconPlaceholder
                lucide="ChevronRightIcon"
                tabler="IconChevronRight"
                hugeicons="ArrowRight01Icon"
                phosphor="CaretRightIcon"
                remixicon="RiArrowRightSLine"
                :sx="styles.navMainIconPlaceholder"
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              <SidebarMenuSubItem
                v-for="subItem in item.items"
                :key="subItem.title"
              >
                <SidebarMenuSubButton as-child>
                  <a :href="subItem.url">
                    <span>
                      {{ subItem.title }}
                    </span>
                  </a>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    </SidebarMenu>
  </SidebarGroup>
</template>
