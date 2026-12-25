<script setup lang="ts">
import { ComboboxCancel } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { InputGroupButton } from "../input-group"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The button's name, which a screen reader announces: "Clear". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("combobox")
</script>

<template>
  <!-- Clears the value too, as Base UI's: the root's `reset-model-value-on-clear`. -->
  <ComboboxCancel
    data-slot="combobox-clear"
    :aria-label="label ?? labels.clear"
    v-bind="attrs"
    as-child
  >
    <InputGroupButton variant="ghost" size="icon-xs" :sx="sx">
      <IconPlaceholder
        lucide="XIcon"
        tabler="IconX"
        hugeicons="Cancel01Icon"
        phosphor="XIcon"
        remixicon="RiCloseLine"
      />
    </InputGroupButton>
  </ComboboxCancel>
</template>
