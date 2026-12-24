<script
  setup
  lang="ts"
  generic="Value, Multiple extends boolean | undefined = false"
>
import { Combobox } from "@kirana-ui/vue/combobox"
import type { RootEmits } from "@kirana-ui/vue/combobox"
import { computed, provide, ref } from "vue"

import { COMBOBOX } from "./context"

/** What the highlight's change tells besides the item: why it moved, and how to keep it. */
type HighlightDetails = Parameters<RootEmits["highlightedValueChange"]>[1]

/**
 * Kirana Primitives' combobox, with Base UI's items-driven API as Vue's Ark UI parts take it: `items` go
 * to the list's slot (Kirana Primitives filters the items by their text), and their labels to Kirana Primitives'
 * `items`, so the input shows a chosen item before the list opens (with none, as when a virtualizer
 * draws the rows, the list's slot is drawn as written); `multiple` makes `v-model` and
 * `default-value` lists. The values are the items themselves, typed by them: `v-model`, the
 * highlight and the callbacks take an item (`Value`), or a list of them with `multiple`.
 */
const props = defineProps<{
  /** The items, or groups of them (`{ value, items }`): the value is an item's either way. */
  items?:
    | readonly (Value | { value: unknown; items: readonly Value[] })[]
    | undefined
  defaultValue?: (Multiple extends true ? Value[] : Value | null) | undefined
  /** `v-model`: one item (`null` for none), or a list in a `multiple` combobox. */
  modelValue?: (Multiple extends true ? Value[] : Value | null) | undefined
  // `& boolean`: a bare `multiple` is then `true`, as Vue casts a boolean prop.
  multiple?: (Multiple & boolean) | undefined
  autoHighlight?: boolean | undefined
  disabled?: boolean | undefined
  itemToStringLabel?: ((item: Value) => string) | undefined
  /** Base UI's object values' keys: Kirana Primitives compares values itself, so taken only. */
  itemToStringValue?: ((item: Value) => string) | undefined
  /** `v-model:highlighted-value`: the item Enter chooses, `null` for none. */
  highlightedValue?: Value | null | undefined
  /** The item the list is on when it first opens with nothing typed, in place of the chosen one. */
  defaultHighlightedValue?: Value | null | undefined
}>()
const emit = defineEmits<{
  "update:modelValue": [value: Multiple extends true ? Value[] : Value | null]
  "update:highlightedValue": [value: Value | null]
  /** The highlight moved (`details.reason`), told `null` when none is highlighted. */
  highlightedValueChange: [value: Value | null, details: HighlightDetails]
}>()

const isGroup = (item: unknown): item is { items: unknown[] } =>
  typeof item === "object" &&
  item !== null &&
  Array.isArray((item as { items?: unknown }).items)
// An item's name, for the parts too, which hold the items as `unknown`: a part cannot know `Value`.
const label = (item: unknown) =>
  props.itemToStringLabel?.(item as Value) ??
  (typeof item === "object" && item !== null && "label" in item
    ? String((item as { label: unknown }).label)
    : String(item))
const items = computed((): readonly unknown[] => props.items ?? [])
const listed = computed(() => props.items !== undefined)
const leaves = computed(() =>
  items.value.flatMap((item) => (isGroup(item) ? item.items : [item]))
)
const labels = computed(() =>
  leaves.value.map((item) => ({ value: item, label: label(item) }))
)
const list = (v: unknown): unknown[] =>
  v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]
// What `ComboboxValue` hands its slot: the caller's while controlled, else the last chosen.
const own = ref<unknown[]>(list(props.defaultValue))
const selected = computed(() =>
  props.modelValue === undefined ? own.value : list(props.modelValue)
)
// Kirana Primitives' root holds the items as `unknown`; they are the caller's own, so `Value`.
const report = (value: unknown) => {
  own.value = list(value)
  emit(
    "update:modelValue",
    value as Multiple extends true ? Value[] : Value | null
  )
}
const highlight = (value: unknown) =>
  emit("update:highlightedValue", value as Value | null)
const highlightMoved = (value: unknown, details: HighlightDetails) =>
  emit("highlightedValueChange", value as Value | null, details)
provide(COMBOBOX, { items, listed, label, selected })
</script>

<template>
  <Combobox.Root
    v-if="multiple"
    multiple
    :items="labels"
    :default-value="list(defaultValue)"
    :value="modelValue === undefined ? undefined : list(modelValue)"
    :auto-highlight="autoHighlight"
    :disabled="disabled"
    :highlighted-value="highlightedValue"
    :default-highlighted-value="defaultHighlightedValue"
    @value-change="report"
    @update:highlighted-value="highlight"
    @highlighted-value-change="highlightMoved"
  >
    <slot />
  </Combobox.Root>
  <Combobox.Root
    v-else
    :items="labels"
    :default-value="defaultValue"
    :value="modelValue"
    :auto-highlight="autoHighlight"
    :disabled="disabled"
    :highlighted-value="highlightedValue"
    :default-highlighted-value="defaultHighlightedValue"
    @value-change="report"
    @update:highlighted-value="highlight"
    @highlighted-value-change="highlightMoved"
  >
    <slot />
  </Combobox.Root>
</template>
