<script setup lang="ts">
import { Separator } from "../separator"
import { elementProps } from "./context"

defineProps(elementProps<"Separator">())
</script>

<template>
  <Separator :orientation="props.orientation ?? 'horizontal'" />
</template>
