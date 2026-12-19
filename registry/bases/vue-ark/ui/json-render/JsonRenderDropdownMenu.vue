<script setup lang="ts">
import { useStateStore } from "@json-render/vue"
import { Button } from "../button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu"
import { elementProps } from "./context"

const context = defineProps(elementProps<"DropdownMenu">())
const store = useStateStore()

function choose(value: string) {
  const path = context.bindings?.value
  if (path) store.set(path, value)
  context.emit("select")
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button type="button" variant="outline">{{ props.label }}</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem
        v-for="item in props.items"
        :key="item.value"
        @click="choose(item.value)"
      >
        {{ item.label }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
