<script setup lang="ts">
/**
 * The command's input alone, with no group or icon around it: a search box of the caller's own,
 * inside `Command`. The arrows move the highlight and Enter chooses from it, and it names the row
 * highlighted. A caller hears what is typed through its `input` event.
 */
import { ListboxFilter } from "reka-ui"
import { useSx } from "@kirana-style/core/vue"

import { command } from "../../../../styles/command.styles"
import { useCommand } from "./context"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
const { query } = useCommand()
</script>

<template>
  <!-- Reka's filter: the arrow keys move the highlight and Enter chooses it, from the input. -->
  <ListboxFilter v-model="query" as-child>
    <input
      data-slot="command-input"
      cmdk-input
      autocomplete="off"
      autocorrect="off"
      spellcheck="false"
      type="text"
      v-bind="attrs"
      :sx="[command.input, sx]"
    />
  </ListboxFilter>
</template>
