<script setup lang="ts">
import { TagsInput } from "@kirana-ui/vue/tags-input"
import { useSx } from "@kirana-style/core/vue"
import { computed } from "vue"

import { useLabels } from "../../../../lib/vue/labels-provider"
import { combobox } from "../../../../styles/combobox.styles"
import { tagsInput } from "../../../../styles/tags-input.styles"
import TagsInputInput from "./TagsInputInput.vue"
import TagsInputItem from "./TagsInputItem.vue"

defineOptions({ inheritAttrs: false })

/**
 * The field: its tags, one `TagsInputItem` for each, then its slot (the input, and a clear button
 * where there is one). With nothing in its slot, a bare input. The tags bind with `v-model:value`.
 * Each tag's remove button and the input it is edited in are named from the labels provider;
 * `labels` words them over the provider's.
 */
const { labels } = defineProps<{
  labels?:
    | {
        remove?: ((tag: string) => string) | undefined
        edit?: ((tag: string) => string) | undefined
      }
    | undefined
}>()
const { sx, attrs } = useSx()
const words = useLabels("tagsInput")
const own = computed(() => ({
  remove: words.value.remove,
  edit: words.value.edit,
  ...labels,
}))
</script>

<template>
  <TagsInput.Root
    data-slot="tags-input"
    :labels="own"
    v-bind="attrs"
    :sx="[combobox.chips, tagsInput.root, sx]"
  >
    <TagsInput.List data-slot="tags-input-list" :sx="combobox.contents">
      <TagsInput.Items v-slot="{ entry }">
        <TagsInputItem :key="entry.key" :entry="entry" />
      </TagsInput.Items>
    </TagsInput.List>
    <slot>
      <TagsInputInput />
    </slot>
  </TagsInput.Root>
</template>
