<script setup lang="ts">
import { Combobox } from "@kirana-ui/vue/combobox"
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
  <!-- Empties the input and the value, as Base UI's. -->
  <Combobox.Clear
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
  </Combobox.Clear>
</template>
