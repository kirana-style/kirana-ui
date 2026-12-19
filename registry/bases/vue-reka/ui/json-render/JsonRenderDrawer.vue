<script setup lang="ts">
import { useStateBinding } from "@json-render/vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "../drawer"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Drawer">())
const [open, setOpen] = useStateBinding<boolean>(context.props.openPath)

function openChange(next: boolean | undefined) {
  setOpen(next ?? false)
}
</script>

<template>
  <Drawer :open="open ?? false" @update:open="openChange">
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>{{ props.title }}</DrawerTitle>
        <DrawerDescription v-if="props.description">
          {{ props.description }}
        </DrawerDescription>
      </DrawerHeader>
      <div :sx="jsonRender.drawerBody"><slot /></div>
    </DrawerContent>
  </Drawer>
</template>
