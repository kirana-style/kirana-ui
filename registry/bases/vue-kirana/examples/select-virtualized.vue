<script setup lang="ts">
import { css } from "@kirana-style/core"

import VirtualRows from "../components/select-virtualized/VirtualRows.vue"
import { Select, SelectContent, SelectTrigger, SelectValue } from "../ui/select"
import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

type Row = { value: string; label: string }

const rows: Row[] = Array.from({ length: 5_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))
const chosen = rows[3_999]!.value

const styles = {
  trigger: css({ width: { "*": null, base: space[48] } }),
}

// How the open list brings a row into view, while it is open.
const scrollTo: { current: (index: number) => void } = { current: () => {} }

// Every row, drawn or not: the keys and typing go through all of them, and the list opens on
// the chosen one.
const collection = {
  count: rows.length,
  label: (index: number) => rows[index]?.label ?? "",
  indexOf: (value: unknown) => rows.findIndex((row) => row.value === value),
  scrollToIndex: (index: number) => scrollTo.current(index),
}
</script>

<template>
  <div :sx="page.example">
    <Select :items="rows" :virtualized="collection" :default-value="chosen">
      <SelectTrigger :sx="styles.trigger">
        <SelectValue placeholder="Select an item" />
      </SelectTrigger>
      <!-- The chosen row may not be drawn, so the list opens below the trigger, not over it. -->
      <SelectContent :align-item-with-trigger="false">
        <VirtualRows :rows="rows" :scroll-to="scrollTo" />
      </SelectContent>
    </Select>
  </div>
</template>
