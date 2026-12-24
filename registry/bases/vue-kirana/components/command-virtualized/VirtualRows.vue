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

import { CommandItem } from "../../ui/command"

/** The commands in view, in the list around them. */
const props = defineProps<{
  shown: readonly { value: string; label: string }[]
  scrollTo: { current: (index: number) => void }
}>()

const styles = {
  // As tall as every command together: what the list scrolls through.
  sizer: css({ position: "relative", width: "100%" }),
  // The commands drawn, moved down to their place among all of them.
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

const sizer = useTemplateRef<HTMLDivElement>("sizer")
// The command list a row is in: what scrolls.
const list = () =>
  sizer.value?.closest<HTMLElement>('[data-slot="command-list"]') ?? null
// The commands start below the list's padding and the group's, which each style sets.
const offset = ref(0)

const virtualizer = useVirtualizer(
  computed(() => ({
    count: props.shown.length,
    getScrollElement: list,
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: offset.value,
  }))
)

onMounted(() => {
  const scroller = list()
  if (scroller && sizer.value)
    offset.value =
      sizer.value.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop
  props.scrollTo.current = (index) => virtualizer.value.scrollToIndex(index)
})
onBeforeUnmount(() => {
  props.scrollTo.current = () => {}
})

// Each search starts at its first command.
watch(
  () => props.shown,
  () => list()?.scrollTo({ top: 0 }),
  { flush: "post" }
)

const drawn = computed(() => virtualizer.value.getVirtualItems())
const height = computed(() => `${virtualizer.value.getTotalSize()}px`)
const moved = computed(
  () =>
    `translateY(${(drawn.value[0]?.start ?? offset.value) - offset.value}px)`
)

// A row's ref is its part's instance: the virtualizer measures the element it draws.
const measure = (instance: unknown) =>
  virtualizer.value.measureElement(elementOf(instance))
</script>

<template>
  <div ref="sizer" :sx="styles.sizer" :style="{ height }">
    <div :sx="styles.window" :style="{ transform: moved }">
      <CommandItem
        v-for="each in drawn"
        :key="shown[each.index]?.value"
        :ref="measure"
        :data-index="each.index"
        :index="each.index"
        :value="shown[each.index]?.value"
      >
        {{ shown[each.index]?.label }}
      </CommandItem>
    </div>
  </div>
</template>
