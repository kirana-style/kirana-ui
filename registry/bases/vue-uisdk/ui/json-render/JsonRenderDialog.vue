<script setup lang="ts">
import { useStateBinding } from "@json-render/vue"
import { jsonRender } from "../../../../styles/json-render.styles"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../dialog"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Dialog">())
const [open, setOpen] = useStateBinding<boolean>(context.props.openPath)
</script>

<template>
  <Dialog :open="open ?? false" @update:open="setOpen">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ props.title }}</DialogTitle>
        <DialogDescription v-if="props.description">
          {{ props.description }}
        </DialogDescription>
      </DialogHeader>
      <div :sx="jsonRender.body"><slot /></div>
    </DialogContent>
  </Dialog>
</template>
