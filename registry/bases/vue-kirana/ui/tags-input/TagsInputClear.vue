<script setup lang="ts">
import { TagsInput } from "@kirana-ui/vue/tags-input"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import { tagsInput } from "../../../../styles/tags-input.styles"
import { Button } from "../button"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /**
   * Its name, which a screen reader announces: "Remove all". The primitive names the button so in
   * English; this name, given over the primitive's, is the one a project translates.
   */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("tagsInput")
</script>

<template>
  <!-- Takes every tag away: a ghost `icon-xs` Button, hidden by the primitive while there is none. -->
  <TagsInput.Clear
    data-slot="tags-input-clear"
    :aria-label="label ?? labels.clear"
    v-bind="attrs"
    as-child
  >
    <Button variant="ghost" size="icon-xs" :sx="[tagsInput.clear, sx]">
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
  </TagsInput.Clear>
</template>
