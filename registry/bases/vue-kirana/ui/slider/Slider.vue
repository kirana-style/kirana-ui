<script setup lang="ts">
import { Slider } from "@kirana-ui/vue/slider"
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { slider } from "../../../../styles/slider.styles"

defineOptions({ inheritAttrs: false })

/**
 * Kirana Primitives' slider, with Vue's Ark UI parts' `v-model` and `default-value` (a number or a list):
 * a thumb per value of a list, one for one number, and given neither, two, for `[min, max]`.
 */
const {
  defaultValue,
  min = 0,
  max = 100,
} = defineProps<{
  defaultValue?: number | number[] | undefined
  min?: number | undefined
  max?: number | undefined
}>()
const model = defineModel<number | number[] | undefined>({ default: undefined })
const { sx, attrs } = useSx()
const thumbs = computed(() => {
  const shape = model.value ?? defaultValue
  return Array.isArray(shape) ? shape.length : shape === undefined ? 2 : 1
})
</script>

<template>
  <Slider.Root
    data-slot="slider"
    :default-value="defaultValue"
    :value="model"
    :min="min"
    :max="max"
    thumb-alignment="edge"
    v-bind="attrs"
    :sx="[slider.root, sx]"
    @value-change="(value: number | number[]) => (model = value)"
  >
    <Slider.Control :sx="slider.control">
      <Slider.Track data-slot="slider-track" :sx="slider.track">
        <Slider.Indicator data-slot="slider-range" :sx="slider.range" />
      </Slider.Track>
      <Slider.Thumb
        v-for="index in thumbs"
        :key="index"
        data-slot="slider-thumb"
        :sx="slider.thumb"
      />
    </Slider.Control>
  </Slider.Root>
</template>
