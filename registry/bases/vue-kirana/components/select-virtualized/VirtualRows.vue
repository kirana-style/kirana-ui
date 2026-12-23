<script setup lang="ts">
import { elementOf } from "@kirana-ui/vue/runtime"
import { css } from "@kirana-style/core"
import { useVirtualizer } from "@tanstack/vue-virtual"
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue"

import { SelectItem } from "../../ui/select"

/**
 * The rows in view, in the list around them. It is in the page while the list is, so each opening
 * starts a virtualizer of its own.
 */
const props = defineProps<{
  rows: readonly { value: string; label: string }[]
  scrollTo: { current: (index: number) => void }
}>()

const styles = {
  // As tall as every row together: what the list scrolls through.
  sizer: css({ position: "relative", width: "100%" }),
  // The rows drawn, moved down to their place among all of them.
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

const sizer = useTemplateRef<HTMLDivElement>("sizer")
// The rows start below the list's padding, which each style sets.
const padding = ref(0)

const virtualizer = useVirtualizer(
  computed(() => ({
    count: props.rows.length,
    getScrollElement: () => sizer.value?.parentElement ?? null,
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: padding.value,
  }))
)

onMounted(() => {
  const list = sizer.value?.parentElement
  if (list) padding.value = parseFloat(getComputedStyle(list).paddingTop)
  props.scrollTo.current = (index) => virtualizer.value.scrollToIndex(index)
})
onBeforeUnmount(() => {
  props.scrollTo.current = () => {}
})

const drawn = computed(() => virtualizer.value.getVirtualItems())
const height = computed(() => `${virtualizer.value.getTotalSize()}px`)
const offset = computed(
  () =>
    `translateY(${(drawn.value[0]?.start ?? padding.value) - padding.value}px)`
)

// A row's ref is its part's instance: the virtualizer measures the element it draws.
const measure = (instance: unknown) =>
  virtualizer.value.measureElement(elementOf(instance))
</script>

<template>
  <div ref="sizer" :sx="styles.sizer" :style="{ height }">
    <div :sx="styles.window" :style="{ transform: offset }">
      <SelectItem
        v-for="each in drawn"
        :key="rows[each.index]?.value"
        :ref="measure"
        :data-index="each.index"
        :index="each.index"
        :value="rows[each.index]?.value"
      >
        {{ rows[each.index]?.label }}
      </SelectItem>
    </div>
  </div>
</template>
