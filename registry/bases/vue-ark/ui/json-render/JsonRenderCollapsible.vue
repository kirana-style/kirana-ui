<script setup lang="ts">
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { ref } from "vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import { Button } from "../button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../collapsible"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Collapsible">())
const open = ref(context.props.defaultOpen ?? false)
</script>

<template>
  <Collapsible v-model:open="open">
    <CollapsibleTrigger as-child>
      <Button
        type="button"
        variant="outline"
        :sx="jsonRender.collapsibleTrigger"
      >
        {{ props.title }}
        <IconPlaceholder
          lucide="ChevronsUpDownIcon"
          tabler="IconSelector"
          hugeicons="UnfoldMoreIcon"
          phosphor="CaretUpDownIcon"
          remixicon="RiArrowUpDownLine"
        />
      </Button>
    </CollapsibleTrigger>
    <CollapsibleContent :sx="jsonRender.collapsibleContent">
      <slot />
    </CollapsibleContent>
  </Collapsible>
</template>
