<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { checkbox } from "../../../../styles/checkbox.styles"

defineOptions({ inheritAttrs: false })

/**
 * Reka UI's checkbox: its root is the box (a `button`, which a `<label for>` reaches), its
 * indicator there only while checked or indeterminate. `checked` and `v-model:checked` are Vue's Ark UI
 * parts' (Base UI's `checked`), passed to Reka UI's `modelValue`.
 */
const { defaultChecked } = defineProps<{
  /** Base UI's boolean. */
  defaultChecked?: boolean | undefined
}>()
const checked = defineModel<boolean | "indeterminate" | undefined>("checked", {
  default: undefined,
})
// `checked-change`, as Ark UI's: the new state, for a caller that keeps its own.
const emit = defineEmits<{
  checkedChange: [details: { checked: boolean | "indeterminate" }]
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <CheckboxRoot
    data-slot="checkbox"
    :default-value="defaultChecked"
    v-bind="{
      ...attrs,
      ...(checked === undefined ? {} : { modelValue: checked }),
    }"
    :sx="[checkbox.root, sx]"
    @update:model-value="
      (value) => ((checked = value), emit('checkedChange', { checked: value }))
    "
  >
    <CheckboxIndicator as-child>
      <span data-slot="checkbox-indicator" :sx="checkbox.indicator">
        <IconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      </span>
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
