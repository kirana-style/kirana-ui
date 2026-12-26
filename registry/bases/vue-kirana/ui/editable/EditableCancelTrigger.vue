<script setup lang="ts">
import { Editable } from "@kirana-ui/vue/editable"
import { useSx } from "@kirana-style/core/vue"
import { useSlots } from "vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import type { button } from "../../../../styles/button.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/** Drops the edit: a ghost icon button with a cross unless given a slot. */
const {
  variant = "ghost",
  size = "icon-sm",
  label,
} = defineProps<{
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  /** Its name while it draws its icon, which a screen reader announces: "Cancel". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const slots = useSlots()
const labels = useLabels("editable")
</script>

<template>
  <Editable.CancelTrigger
    data-slot="editable-cancel-trigger"
    :aria-label="slots.default ? undefined : (label ?? labels.cancel)"
    v-bind="attrs"
    as-child
  >
    <Button :variant="variant" :size="size" :sx="sx">
      <slot>
        <IconPlaceholder
          lucide="XIcon"
          tabler="IconX"
          hugeicons="Cancel01Icon"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
      </slot>
    </Button>
  </Editable.CancelTrigger>
</template>
