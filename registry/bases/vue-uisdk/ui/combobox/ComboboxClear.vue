<script setup lang="ts">
import { ComboboxClear } from "@ui-sdk/vue/combobox"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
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
  <UisdkPart
    :part="ComboboxClear"
    slot-name="combobox-clear"
    tag="button"
    as-child
    :aria-label="label ?? labels.clear"
    v-bind="attrs"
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
  </UisdkPart>
</template>
