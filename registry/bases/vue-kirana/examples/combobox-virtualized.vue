<script setup lang="ts">
import { computed, ref } from "vue"

import VirtualRows from "../components/combobox-virtualized/VirtualRows.vue"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxList,
} from "../ui/combobox"
import { page } from "../../../styles/page.styles"

type Row = { value: string; label: string }

const rows: Row[] = Array.from({ length: 10_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))

// What was typed: the rows are filtered here, not by the combobox.
const query = ref("")
// How the open list brings a row into view, while it is open.
const scrollTo: { current: (index: number) => void } = { current: () => {} }

const shown = computed(() => {
  const text = query.value.trim().toLowerCase()
  return text
    ? rows.filter((row) => row.label.toLowerCase().includes(text))
    : rows
})

// Every row, drawn or not: the keys move through all of them and ask for a row to be drawn.
const collection = computed(() => {
  const each = shown.value
  return {
    count: each.length,
    label: (index: number) => each[index]?.label ?? "",
    indexOf: (value: unknown) => each.indexOf(value as Row),
    scrollToIndex: (index: number) => scrollTo.current(index),
  }
})

// A chosen row's label fills the input: only typing filters.
const filter = (value: string, details: { reason: string }) => {
  query.value = details.reason === "input-change" ? value : ""
}
</script>

<template>
  <div :sx="page.example">
    <Combobox :virtualized="collection" @input-value-change="filter">
      <ComboboxInput placeholder="Search 10,000 items" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          <VirtualRows :shown="shown" :scroll-to="scrollTo" />
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </div>
</template>
