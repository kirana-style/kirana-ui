<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { command } from "../../../../styles/command.styles"
import { InputGroup, InputGroupAddon } from "../input-group"
import CommandField from "./CommandField.vue"

defineOptions({ inheritAttrs: false })

const { sx, attrs } = useSx()
</script>

<template>
  <div data-slot="command-input-wrapper" :sx="command.inputWrapper">
    <InputGroup :sx="command.inputGroup">
      <CommandField v-bind="attrs" :sx="sx" />
      <InputGroupAddon>
        <IconPlaceholder
          lucide="SearchIcon"
          tabler="IconSearch"
          hugeicons="SearchIcon"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          :sx="command.inputIcon"
        />
      </InputGroupAddon>
    </InputGroup>
  </div>
</template>
