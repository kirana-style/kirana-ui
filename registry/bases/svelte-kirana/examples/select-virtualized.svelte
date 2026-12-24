<script lang="ts">
  import { css } from "@kirana-style/core"

  import VirtualRows from "../components/select-virtualized/VirtualRows.svelte"
  import {
    Select,
    SelectContent,
    SelectTrigger,
    SelectValue,
  } from "../ui/select"
  import { space } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"

  type Row = { value: string; label: string }

  const rows: Row[] = Array.from({ length: 5_000 }, (_, index) => ({
    value: `item-${index + 1}`,
    label: `Item ${index + 1}`,
  }))

  const styles = {
    trigger: css({ width: { "*": null, base: space[48] } }),
  }

  // How the open list brings a row into view, while it is open.
  const scrollTo = { current: (_index: number) => {} }

  // Every row, drawn or not: the keys and typing go through all of them, and the list opens on
  // the chosen one.
  const collection = {
    count: rows.length,
    label: (index: number) => rows[index]?.label ?? "",
    indexOf: (value: unknown) => rows.findIndex((row) => row.value === value),
    scrollToIndex: (index: number) => scrollTo.current(index),
  }
</script>

<div sx={page.example}>
  <Select
    items={rows}
    virtualized={collection}
    defaultValue={rows[3_999]!.value}
  >
    <SelectTrigger sx={styles.trigger}>
      <SelectValue placeholder="Select an item" />
    </SelectTrigger>
    <!-- The chosen row may not be drawn, so the list opens below the trigger, not over it. -->
    <SelectContent alignItemWithTrigger={false}>
      <VirtualRows {rows} {scrollTo} />
    </SelectContent>
  </Select>
</div>
