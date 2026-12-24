<script setup lang="ts">
import { AlertDialog } from "@kirana-ui/vue/alert-dialog"
import { useSx } from "@kirana-style/core/vue"

import type { button } from "../../../../styles/button.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

const { variant = "outline", size = "default" } = defineProps<{
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <AlertDialog.Close data-slot="alert-dialog-cancel" v-bind="attrs" as-child>
    <Button :variant="variant" :size="size" :sx="sx">
      <slot />
    </Button>
  </AlertDialog.Close>
</template>
