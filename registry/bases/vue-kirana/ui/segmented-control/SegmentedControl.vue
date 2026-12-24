<script setup lang="ts">
import { SegmentedControl } from "@kirana-ui/vue/segmented-control"
import { useSx } from "@kirana-style/core/vue"
import { provide, toRef } from "vue"

import { segmentedControl } from "../../../../styles/segmented-control.styles"
import { tabs } from "../../../../styles/tabs.styles"
import { SEGMENTED_CONTROL } from "./context"
import type { SegmentedControlSize } from "./context"

defineOptions({ inheritAttrs: false })

/**
 * One value chosen from a few, on Kirana Primitives' segmented control: a radio group whose chosen
 * surface slides to a new choice, with `v-model:value` or `default-value`. Its other props are the
 * primitive's (`disabled`, `read-only`, `name`, `required`, `loop-focus`).
 */
const props = withDefaults(
  defineProps<{
    size?: SegmentedControlSize | undefined
    value?: string | undefined
    defaultValue?: string | undefined
  }>(),
  { size: "default", value: undefined, defaultValue: undefined }
)
const emit = defineEmits<{ "update:value": [value: string] }>()
const { sx, attrs } = useSx()
provide(SEGMENTED_CONTROL, toRef(props, "size"))
</script>

<template>
  <SegmentedControl.Root
    data-slot="segmented-control"
    :data-size="size"
    :value="value"
    :default-value="defaultValue"
    v-bind="attrs"
    :sx="[tabs.list, tabs.listDefault, segmentedControl.root, sx]"
    @update:value="(next: unknown) => emit('update:value', next as string)"
  >
    <SegmentedControl.Indicator
      data-slot="segmented-control-indicator"
      :sx="segmentedControl.indicator"
    />
    <slot />
  </SegmentedControl.Root>
</template>
