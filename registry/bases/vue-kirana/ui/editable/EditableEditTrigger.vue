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

/** Starts an edit: a ghost icon button with a pencil unless given a slot. */
const {
  variant = "ghost",
  size = "icon-sm",
  label,
} = defineProps<{
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  /** Its name while it draws its icon, which a screen reader announces: "Edit". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const slots = useSlots()
const labels = useLabels("editable")
</script>

<template>
  <Editable.EditTrigger
    data-slot="editable-edit-trigger"
    :aria-label="slots.default ? undefined : (label ?? labels.edit)"
    v-bind="attrs"
    as-child
  >
    <Button :variant="variant" :size="size" :sx="sx">
      <slot>
        <IconPlaceholder
          lucide="PencilIcon"
          tabler="IconPencil"
          hugeicons="EditIcon"
          phosphor="PencilIcon"
          remixicon="RiPencilLine"
        />
      </slot>
    </Button>
  </Editable.EditTrigger>
</template>
