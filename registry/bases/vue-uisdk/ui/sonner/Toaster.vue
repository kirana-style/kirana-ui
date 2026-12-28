<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue"
import { useSx } from "@kirana-style/core/vue"
import { Toaster as Sonner } from "vue-sonner"
import "vue-sonner/style.css"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { theme as tokens } from "../../../../core/tokens"
import { keepAboveModals } from "../../../../lib/above-modals"
import { aboveModals } from "../../../../styles/above-modals.styles"
import { sonner } from "../../../../styles/sonner.styles"

defineOptions({ inheritAttrs: false })

/**
 * Pass `theme` from your colour mode (Sonner's `light`, `dark` or `system`, the default here);
 * upstream reads it from `next-themes`. ui-sdk's modals are in the browser's top layer, so the
 * toaster is too, over them.
 */
const { theme: mode = "system" } = defineProps<{
  theme?: "light" | "dark" | "system" | undefined
}>()
const { sx, attrs } = useSx()
const layer = useTemplateRef("layer")
let release: (() => void) | undefined
onMounted(() => {
  if (layer.value) release = keepAboveModals(layer.value)
})
onBeforeUnmount(() => release?.())
</script>

<template>
  <div ref="layer" popover="manual" :sx="aboveModals">
    <Sonner
      :theme="mode"
      :sx="[sonner.toaster, sx]"
      :style="{
        '--normal-bg': tokens.popover,
        '--normal-text': tokens.popoverForeground,
        '--normal-border': tokens.border,
        '--border-radius': 'var(--sonner-radius)',
      }"
      v-bind="attrs"
    >
      <template #success-icon>
        <IconPlaceholder
          lucide="CircleCheckIcon"
          tabler="IconCircleCheck"
          hugeicons="CheckmarkCircle02Icon"
          phosphor="CheckCircleIcon"
          remixicon="RiCheckboxCircleLine"
          :sx="sonner.icon"
        />
      </template>
      <template #info-icon>
        <IconPlaceholder
          lucide="InfoIcon"
          tabler="IconInfoCircle"
          hugeicons="InformationCircleIcon"
          phosphor="InfoIcon"
          remixicon="RiInformationLine"
          :sx="sonner.icon"
        />
      </template>
      <template #warning-icon>
        <IconPlaceholder
          lucide="TriangleAlertIcon"
          tabler="IconAlertTriangle"
          hugeicons="Alert02Icon"
          phosphor="WarningIcon"
          remixicon="RiErrorWarningLine"
          :sx="sonner.icon"
        />
      </template>
      <template #error-icon>
        <IconPlaceholder
          lucide="OctagonXIcon"
          tabler="IconAlertOctagon"
          hugeicons="MultiplicationSignCircleIcon"
          phosphor="XCircleIcon"
          remixicon="RiCloseCircleLine"
          :sx="sonner.icon"
        />
      </template>
      <template #loading-icon>
        <IconPlaceholder
          lucide="Loader2Icon"
          tabler="IconLoader"
          hugeicons="Loading03Icon"
          phosphor="SpinnerIcon"
          remixicon="RiLoaderLine"
          :sx="sonner.loading"
        />
      </template>
    </Sonner>
  </div>
</template>
