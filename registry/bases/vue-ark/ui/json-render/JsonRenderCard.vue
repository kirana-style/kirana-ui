<script setup lang="ts">
import { jsonRender } from "../../../../styles/json-render.styles"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../card"
import { elementProps } from "./context"

defineProps(elementProps<"Card">())
</script>

<template>
  <Card
    :sx="
      jsonRender.card({
        maxWidth: props.maxWidth ?? 'full',
        centered: props.centered ? 'true' : 'false',
      })
    "
  >
    <CardHeader v-if="props.title || props.description">
      <CardTitle v-if="props.title">{{ props.title }}</CardTitle>
      <CardDescription v-if="props.description">
        {{ props.description }}
      </CardDescription>
    </CardHeader>
    <CardContent :sx="jsonRender.cardContent"><slot /></CardContent>
  </Card>
</template>
