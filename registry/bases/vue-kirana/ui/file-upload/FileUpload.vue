<script setup lang="ts">
import { FileUpload } from "@kirana-ui/vue/file-upload"
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { fileUpload } from "../../../../styles/file-upload.styles"

defineOptions({ inheritAttrs: false })

/**
 * The root: the files it holds bind with `v-model:files`. Each file's remove button is named from
 * the labels provider; `labels` words it over the provider's.
 */
const { labels } = defineProps<{
  labels?: { remove?: ((name: string) => string) | undefined } | undefined
}>()
const { sx, attrs } = useSx()
const words = useLabels("fileUpload")
const own = computed(() => ({ remove: words.value.remove, ...labels }))
</script>

<template>
  <FileUpload.Root
    data-slot="file-upload"
    :labels="own"
    v-bind="attrs"
    :sx="[fileUpload.root, sx]"
  >
    <slot />
  </FileUpload.Root>
</template>
