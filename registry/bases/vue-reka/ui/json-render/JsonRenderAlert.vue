<script setup lang="ts">
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { computed } from "vue"
import { Alert, AlertDescription, AlertTitle } from "../alert"
import { elementProps } from "./context"

const context = defineProps(elementProps<"Alert">())
const type = computed(() => context.props.type ?? "info")
</script>

<template>
  <Alert :variant="type === 'error' ? 'destructive' : 'default'">
    <IconPlaceholder
      v-if="type === 'success'"
      lucide="CheckCircle2Icon"
      tabler="IconCircleCheckFilled"
      hugeicons="CheckmarkCircle02Icon"
      phosphor="CheckCircleIcon"
      remixicon="RiCheckboxCircleLine"
    />
    <IconPlaceholder
      v-else-if="type === 'warning'"
      lucide="AlertTriangleIcon"
      tabler="IconAlertTriangle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningIcon"
      remixicon="RiErrorWarningLine"
    />
    <IconPlaceholder
      v-else-if="type === 'error'"
      lucide="CircleAlertIcon"
      tabler="IconExclamationCircle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningCircleIcon"
      remixicon="RiErrorWarningLine"
    />
    <IconPlaceholder
      v-else
      lucide="InfoIcon"
      tabler="IconInfoCircle"
      hugeicons="AlertCircleIcon"
      phosphor="InfoIcon"
      remixicon="RiInformationLine"
    />
    <AlertTitle>{{ props.title }}</AlertTitle>
    <AlertDescription v-if="props.message">{{
      props.message
    }}</AlertDescription>
  </Alert>
</template>
