<script setup lang="ts">
import { FileUpload } from "@kirana-ui/vue/file-upload"
import { useSx } from "@kirana-style/core/vue"
import { useSlots } from "vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import type { button } from "../../../../styles/button.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/**
 * A ghost icon Button that removes its file. With nothing in its slot it draws a cross, named
 * `label`, or by the root's `labels.remove`: "Remove" and the file's name.
 */
const {
  variant = "ghost",
  size = "icon-xs",
  label,
} = defineProps<{
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  /** Its name while it draws its cross, which a screen reader announces: "Remove photo.png". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const slots = useSlots()
</script>

<template>
  <FileUpload.ItemRemove
    data-slot="file-upload-item-remove"
    :aria-label="slots.default ? undefined : label"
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
  </FileUpload.ItemRemove>
</template>
