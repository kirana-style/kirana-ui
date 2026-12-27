<script setup lang="ts">
import { ListboxContent } from "@ark-ui/vue"
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { command } from "../../../../styles/command.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
const labels = useLabels("command")
</script>

<template>
  <ListboxContent as-child>
    <div
      data-slot="command-list"
      cmdk-list
      :aria-label="labels.list"
      v-bind="attrs"
      :sx="[command.list, sx]"
    >
      <div cmdk-list-sizer><slot /></div>
    </div>
  </ListboxContent>
</template>
