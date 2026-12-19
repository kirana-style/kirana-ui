<script setup lang="ts">
import { Tabs, TabsList, TabsTrigger } from "../tabs"
import { elementProps, useValue } from "./context"

const context = defineProps(elementProps<"Tabs">())
const tab = useValue(
  () => context.props.value ?? context.props.defaultValue,
  () => context.bindings?.value,
  context.props.tabs[0]?.value ?? ""
)

function choose(next: string | undefined) {
  tab.set(next ?? "")
  context.emit("change")
}
</script>

<template>
  <Tabs :model-value="tab.value.value" @update:model-value="choose">
    <TabsList>
      <TabsTrigger
        v-for="item in props.tabs"
        :key="item.value"
        :value="item.value"
      >
        {{ item.label }}
      </TabsTrigger>
    </TabsList>
    <slot />
  </Tabs>
</template>
