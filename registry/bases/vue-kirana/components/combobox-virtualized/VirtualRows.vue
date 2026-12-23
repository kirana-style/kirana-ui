<script setup lang="ts">
import { elementOf } from "@kirana-ui/vue/runtime"
import { css } from "@kirana-style/core"
import { useVirtualizer } from "@tanstack/vue-virtual"
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from "vue"

import { ComboboxItem } from "../../ui/combobox"

/**
 * The rows in view, in the list around them. It is in the page while the list is, so each opening
 * starts a virtualizer of its own.
 */
const props = defineProps<{
  shown: readonly { value: string; label: string }[]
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
    count: props.shown.length,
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

// A new search starts at its first row.
watch(
  () => props.shown,
  () => sizer.value?.parentElement?.scrollTo({ top: 0 }),
  { flush: "post" }
)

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
      <!-- Keyed by place and value: the list keeps the place a row first had, and Vue's item the
           value it was first given, so a row the filter moves or replaces is drawn anew. -->
      <ComboboxItem
        v-for="each in drawn"
        :key="`${each.index}:${shown[each.index]?.value}`"
        :ref="measure"
        :data-index="each.index"
        :index="each.index"
        :value="shown[each.index]"
      >
        {{ shown[each.index]?.label }}
      </ComboboxItem>
    </div>
  </div>
</template>
