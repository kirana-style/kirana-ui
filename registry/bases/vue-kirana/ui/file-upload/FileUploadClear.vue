<script setup lang="ts">
import { FileUpload } from "@kirana-ui/vue/file-upload"
import { useSx } from "@kirana-style/core/vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import type { button } from "../../../../styles/button.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/** A Button that removes every file: hidden while there is none. */
const {
  variant = "ghost",
  size = "sm",
  label,
} = defineProps<{
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  /**
   * Its name, which a screen reader announces: "Remove all". The primitive names the button so in
   * English whatever it shows; this name, given over the primitive's, is the one a project
   * translates.
   */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("fileUpload")
</script>

<template>
  <FileUpload.Clear
    data-slot="file-upload-clear"
    :aria-label="label ?? labels.clear"
    v-bind="attrs"
    as-child
  >
    <Button :variant="variant" :size="size" :sx="sx">
      <slot />
    </Button>
  </FileUpload.Clear>
</template>
