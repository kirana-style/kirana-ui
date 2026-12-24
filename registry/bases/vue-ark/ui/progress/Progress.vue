<script setup lang="ts">
import { ProgressRoot } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"

import { progress } from "../../../../styles/progress.styles"
import ProgressIndicator from "./ProgressIndicator.vue"
import ProgressTrack from "./ProgressTrack.vue"

defineOptions({ inheritAttrs: false })

// `value`, as Base UI's: Ark's `model-value`, for a progress its caller moves.
const { value } = defineProps<{ value?: number | null | undefined }>()
const { sx, attrs } = useSx()
</script>

<template>
  <ProgressRoot
    data-slot="progress"
    v-bind="{ ...(value === undefined ? {} : { modelValue: value }), ...attrs }"
    :sx="[progress.root, sx]"
  >
    <slot />
    <ProgressTrack>
      <ProgressIndicator />
    </ProgressTrack>
  </ProgressRoot>
</template>
