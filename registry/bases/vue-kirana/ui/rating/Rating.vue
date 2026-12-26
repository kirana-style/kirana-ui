<script setup lang="ts">
import { Rating } from "@kirana-ui/vue/rating"
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { rating } from "../../../../styles/rating.styles"
import RatingItem from "./RatingItem.vue"
import RatingItems from "./RatingItems.vue"

defineOptions({ inheritAttrs: false })

type RatingVariants = NonNullable<Parameters<typeof rating>[0]>

/**
 * A score from a row of stars, drawn from `count`; a slot replaces the stars. Each star is named
 * from the labels provider: "3 of 5"; `labels` words it over the provider's. Its other props are
 * the primitive root's (`v-model:value`, `default-value`, `allow-half`, `read-only` …).
 */
const { size = "default", labels } = defineProps<{
  size?: RatingVariants["size"] | undefined
  labels?:
    | { item?: ((value: number, count: number) => string) | undefined }
    | undefined
}>()
const { sx, attrs } = useSx()
const words = useLabels("rating")
const own = computed(() => ({ item: words.value.item, ...labels }))
</script>

<template>
  <Rating.Root
    data-slot="rating"
    :data-size="size"
    :labels="own"
    v-bind="attrs"
    :sx="[rating({ size }), sx]"
  >
    <slot>
      <RatingItems v-slot="{ place }">
        <RatingItem :place="place" />
      </RatingItems>
    </slot>
  </Rating.Root>
</template>
