<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { command } from "../../../../styles/command.styles"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../dialog"

defineOptions({ inheritAttrs: false })

const {
  title,
  description,
  showCloseButton = false,
} = defineProps<{
  title?: string | undefined
  description?: string | undefined
  showCloseButton?: boolean | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("command")
</script>

<template>
  <Dialog v-bind="attrs">
    <DialogHeader :sx="visuallyHidden">
      <DialogTitle>{{ title ?? labels.title }}</DialogTitle>
      <DialogDescription>{{
        description ?? labels.description
      }}</DialogDescription>
    </DialogHeader>
    <DialogContent
      :sx="[command.dialog, sx]"
      :show-close-button="showCloseButton"
    >
      <slot />
    </DialogContent>
  </Dialog>
</template>
