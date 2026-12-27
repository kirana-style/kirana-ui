<script setup lang="ts">
import { CommandList } from "@ui-sdk/vue/command"
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { command } from "../../../../styles/command.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
const labels = useLabels("command")
</script>

<template>
  <UisdkPart
    :part="CommandList"
    slot-name="command-list"
    tag="div"
    cmdk-list
    :aria-label="labels.list"
    v-bind="attrs"
    :sx="[command.list, sx]"
  >
    <div cmdk-list-sizer><slot /></div>
  </UisdkPart>
</template>
