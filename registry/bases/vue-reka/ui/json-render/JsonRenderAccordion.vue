<script setup lang="ts">
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../accordion"
import { elementProps } from "./context"

defineProps(elementProps<"Accordion">())
</script>

<template>
  <Accordion :multiple="props.type === 'multiple'">
    <AccordionItem
      v-for="(item, index) in props.items"
      :key="index"
      :value="`item-${index}`"
    >
      <AccordionTrigger>{{ item.title }}</AccordionTrigger>
      <AccordionContent>{{ item.content }}</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
