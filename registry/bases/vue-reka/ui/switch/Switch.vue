<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { switchStyles } from "../../../../styles/switch.styles"

defineOptions({ inheritAttrs: false })

/**
 * Reka UI's switch: its root is the track (a `button`, which a `<label for>` reaches), its thumb
 * inside. `checked` and `v-model:checked` are Vue's Ark UI parts' (Base UI's `checked`), passed to Reka UI's
 * `modelValue`.
 */
const { defaultChecked, size = "default" } = defineProps<{
  /** Base UI's boolean. */
  defaultChecked?: boolean | undefined
  size?: "sm" | "default" | undefined
}>()
const checked = defineModel<boolean | undefined>("checked", {
  default: undefined,
})
const { sx, attrs } = useSx()
</script>

<template>
  <SwitchRoot
    data-slot="switch"
    :data-size="size"
    :default-value="defaultChecked"
    v-bind="{
      ...attrs,
      ...(checked === undefined ? {} : { modelValue: checked }),
    }"
    :sx="[switchStyles.root, sx]"
    @update:model-value="(value) => (checked = value)"
  >
    <SwitchThumb data-slot="switch-thumb" :sx="switchStyles.thumb" />
  </SwitchRoot>
</template>
