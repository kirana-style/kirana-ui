<script setup lang="ts">
import {
  FlexRender,
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/vue-table"
import { useVirtualizer } from "@tanstack/vue-virtual"
import { elementOf } from "@kirana-ui/vue/runtime"
import { css } from "@kirana-style/core"
import { computed, useTemplateRef } from "vue"

import IconPlaceholder from "../../../icons/IconPlaceholder.vue"
import { Button } from "../ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"
import { radius, theme } from "../../../core/tokens"
import {
  containerSize,
  fontSize,
  fontWeight,
  lineHeight,
  space,
} from "../../../core/scales"
import { page } from "../../../styles/page.styles"

type Payment = {
  id: string
  amount: number
  status: "pending" | "processing" | "success" | "failed"
  email: string
}

const statuses = ["pending", "processing", "success", "failed"] as const
const names = ["ken", "abe", "monserrat", "silas", "carmella", "jason"]

const data: Payment[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `payment-${index + 1}`,
  status: statuses[index % statuses.length]!,
  email: `${names[index % names.length]}${index + 1}@example.com`,
  amount: ((index * 7_919) % 100_000) / 100,
}))

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
})
const columnHelper = createColumnHelper<typeof features, Payment>()

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const styles = {
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: space[2],
    width: "100%",
    maxWidth: containerSize["2xl"],
  }),
  // A fixed height: the table's own container, the box that scrolls, shrinks to it.
  frame: css({
    display: "flex",
    flexDirection: "column",
    height: space[96],
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    borderRadius: radius.lg,
    overflow: "hidden",
  }),
  // Columns keep their widths whichever rows are drawn.
  table: css({ tableLayout: "fixed" }),
  header: css({
    position: "sticky",
    insetBlockStart: 0,
    zIndex: 1,
    backgroundColor: theme.background,
    // A collapsed table's borders stay with its grid: the line under a header that sticks is drawn.
    boxShadow: `inset 0 -1px 0 ${theme.border}`,
  }),
  status: css({ textTransform: "capitalize" }),
  right: css({ textAlign: "right" }),
  amount: css({ textAlign: "right", fontWeight: fontWeight.medium }),
  caption: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
}

// The columns hold the data and how each one sorts; the template draws the headers and cells that
// are more than their value (the sorting buttons, the status, the amount), by column id.
const columns = columnHelper.columns([
  columnHelper.accessor("status", { header: "Status" }),
  columnHelper.accessor("email", { header: "Email", sortFn: "alphanumeric" }),
  columnHelper.accessor("amount", { header: "Amount", sortFn: "basic" }),
])

// The table keeps its own sorting (TanStack Table 9's atoms, which Vue's adapter makes reactive).
const table = useTable({ features, data, columns })
const rows = computed(() => table.getRowModel().rows)

// The table's container, which scrolls: Table draws it around the table.
const container = useTemplateRef("container")

const virtualizer = useVirtualizer(
  computed(() => ({
    count: rows.value.length,
    getScrollElement: () => elementOf(container.value),
    estimateSize: () => 37,
    overscan: 10,
  }))
)
const drawn = computed(() => virtualizer.value.getVirtualItems())
// Empty rows above and below the ones drawn hold the scroll's height.
const before = computed(() => drawn.value[0]?.start ?? 0)
const after = computed(
  () => virtualizer.value.getTotalSize() - (drawn.value.at(-1)?.end ?? 0)
)

// A row's ref is its part's instance: the virtualizer measures the element it draws.
const measure = (instance: unknown) =>
  virtualizer.value.measureElement(elementOf(instance))
</script>

<template>
  <div :sx="page.example">
    <div :sx="styles.root">
      <div :sx="styles.frame">
        <Table ref="container" :sx="styles.table">
          <TableHeader :sx="styles.header">
            <TableRow
              v-for="headerGroup in table.getHeaderGroups()"
              :key="headerGroup.id"
            >
              <TableHead v-for="header in headerGroup.headers" :key="header.id">
                <template v-if="header.isPlaceholder" />
                <Button
                  v-else-if="header.column.id === 'email'"
                  variant="ghost"
                  @click="
                    header.column.toggleSorting(
                      header.column.getIsSorted() === 'asc'
                    )
                  "
                >
                  Email
                  <IconPlaceholder
                    lucide="ArrowUpDownIcon"
                    tabler="IconArrowsSort"
                    hugeicons="ArrowUpDownIcon"
                    phosphor="ArrowsDownUpIcon"
                    remixicon="RiArrowUpDownLine"
                  />
                </Button>
                <div
                  v-else-if="header.column.id === 'amount'"
                  :sx="styles.right"
                >
                  <Button
                    variant="ghost"
                    @click="
                      header.column.toggleSorting(
                        header.column.getIsSorted() === 'asc'
                      )
                    "
                  >
                    Amount
                    <IconPlaceholder
                      lucide="ArrowUpDownIcon"
                      tabler="IconArrowsSort"
                      hugeicons="ArrowUpDownIcon"
                      phosphor="ArrowsDownUpIcon"
                      remixicon="RiArrowUpDownLine"
                    />
                  </Button>
                </div>
                <FlexRender v-else :header="header" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <tr
              v-if="before > 0"
              aria-hidden="true"
              :style="{ height: `${before}px` }"
            />
            <TableRow
              v-for="each in drawn"
              :key="rows[each.index]?.id"
              :ref="measure"
              :data-index="each.index"
            >
              <TableCell
                v-for="cell in rows[each.index]?.getAllCells()"
                :key="cell.id"
              >
                <div v-if="cell.column.id === 'status'" :sx="styles.status">
                  {{ cell.getValue() }}
                </div>
                <div
                  v-else-if="cell.column.id === 'amount'"
                  :sx="styles.amount"
                >
                  {{ currency.format(cell.row.original.amount) }}
                </div>
                <FlexRender v-else :cell="cell" />
              </TableCell>
            </TableRow>
            <tr
              v-if="after > 0"
              aria-hidden="true"
              :style="{ height: `${after}px` }"
            />
          </TableBody>
        </Table>
      </div>
      <p :sx="styles.caption">
        {{ rows.length.toLocaleString("en-US") }} payments,
        {{ drawn.length }} rows drawn.
      </p>
    </div>
  </div>
</template>
