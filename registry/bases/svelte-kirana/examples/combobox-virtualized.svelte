<script lang="ts">
  import type { ChangeDetails, ComboboxInputValueChangeReason } from "@kirana-ui/svelte"

  import VirtualRows from "../components/combobox-virtualized/VirtualRows.svelte"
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
  let query = $state("")
  // How the open list brings a row into view, while it is open.
  const scrollTo = { current: (_index: number) => {} }

  const shown = $derived.by(() => {
    const text = query.trim().toLowerCase()
    return text
      ? rows.filter((row) => row.label.toLowerCase().includes(text))
      : rows
  })

  // Every row, drawn or not: the keys move through all of them and ask for a row to be drawn.
  const collection = $derived({
    count: shown.length,
    label: (index: number) => shown[index]?.label ?? "",
    // The combobox hands back the chosen row as Svelte's proxy of it, not the row itself, so the
    // row is found by its value.
    indexOf: (value: unknown) =>
      shown.findIndex((row) => row.value === (value as Row | null)?.value),
    scrollToIndex: (index: number) => scrollTo.current(index),
  })
</script>

<div sx={page.example}>
  <Combobox
    virtualized={collection}
    onInputValueChange={(
      value: string,
      details: ChangeDetails<ComboboxInputValueChangeReason>
    ) =>
      // A chosen row's label fills the input: only typing filters.
      (query = details.reason === "input-change" ? value : "")}
  >
    <ComboboxInput placeholder="Search 10,000 items" />
    <ComboboxContent>
      <ComboboxEmpty>No items found.</ComboboxEmpty>
      <ComboboxList>
        <VirtualRows {shown} {scrollTo} />
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</div>
