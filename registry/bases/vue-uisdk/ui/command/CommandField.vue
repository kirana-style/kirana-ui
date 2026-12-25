<script setup lang="ts">
/**
 * The command's input alone, with no group or icon around it: a search box of the caller's own,
 * inside `Command`. The arrows move the highlight and Enter chooses from it, and it is the
 * command's combobox. A caller hears what is typed through its `input` event.
 */
import { CommandInput } from "@ui-sdk/vue/command"
import { useSx } from "@kirana-style/core/vue"

import { UisdkPart } from "../../../../lib/vue/uisdk-slot"
import { command } from "../../../../styles/command.styles"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <UisdkPart
    :part="CommandInput"
    slot-name="command-input"
    tag="input"
    cmdk-input
    autocomplete="off"
    autocorrect="off"
    spellcheck="false"
    v-bind="attrs"
    :sx="[command.input, sx]"
  />
</template>
