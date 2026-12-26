<script setup lang="ts">
import { useSx } from "@kirana-style/core/vue"

import { spinner } from "../../../../styles/spinner.styles"
import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"

defineOptions({ inheritAttrs: false })

const { label } = defineProps<{
  /** The spinner's name, which a screen reader announces: "Loading". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("spinner")
</script>

<template>
  <IconPlaceholder
    data-slot="spinner"
    lucide="Loader2Icon"
    tabler="IconLoader"
    hugeicons="Loading03Icon"
    phosphor="SpinnerIcon"
    remixicon="RiLoaderLine"
    role="status"
    :aria-label="label ?? labels.label"
    v-bind="attrs"
    :sx="[spinner, sx]"
  />
</template>
