<script setup lang="ts">
import { Button } from "../button"
import { elementProps } from "./context"

defineProps(elementProps<"Button">())

const VARIANTS = {
  primary: "default",
  secondary: "secondary",
  danger: "destructive",
} as const
</script>

<template>
  <Button
    type="button"
    :variant="VARIANTS[props.variant ?? 'primary']"
    :disabled="props.disabled ?? false"
    @click="emit('press')"
  >
    {{ props.label }}
  </Button>
</template>
