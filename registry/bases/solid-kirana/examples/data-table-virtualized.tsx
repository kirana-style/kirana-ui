import { For, Show, createMemo } from "solid-js"
import { css } from "@kirana-style/core"

import { IconPlaceholder } from "../ui/icon-placeholder"
import {
  createColumnHelper,
  createSortedRowModel,
  createTable,
  FlexRender,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
} from "../../../lib/solid2/table"
import { createVirtualizer } from "../../../lib/solid2/virtualizer"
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

function SortButton(props: { label: string; onClick: () => void }) {
  return (
    <Button variant="ghost" onClick={() => props.onClick()}>
      {props.label}
      <IconPlaceholder
        lucide="ArrowUpDownIcon"
        tabler="IconArrowsSort"
        hugeicons="ArrowUpDownIcon"
        phosphor="ArrowsDownUpIcon"
        remixicon="RiArrowUpDownLine"
      />
    </Button>
  )
}

const columns = columnHelper.columns([
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ row }) => <div sx={styles.status}>{row.getValue("status")}</div>,
  }),
  columnHelper.accessor("email", {
    header: ({ column }) => (
      <SortButton
        label="Email"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      />
    ),
    sortFn: "alphanumeric",
  }),
  columnHelper.accessor("amount", {
    header: ({ column }) => (
      <div sx={styles.right}>
        <SortButton
          label="Amount"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        />
      </div>
    ),
    sortFn: "basic",
    cell: ({ row }) => (
      <div sx={styles.amount}>{currency.format(row.getValue("amount"))}</div>
    ),
  }),
])

export default function DataTableVirtualized() {
  // The table keeps its own sorting (TanStack Table 9's atoms, which `lib/solid2/table` makes
  // reactive), where React's holds it in a state of its own.
  const table = createTable({ features, data, columns })
  const rows = () => table.getRowModel().rows
  // The table's container, which scrolls: Table draws it around the table.
  let element: HTMLTableElement | undefined

  const virtualizer = createVirtualizer({
    get count() {
      return rows().length
    },
    getScrollElement: () => element?.parentElement ?? null,
    estimateSize: () => 37,
    overscan: 10,
  })
  // Each row drawn, with the place it is drawn at.
  const drawn = createMemo(() =>
    virtualizer
      .getVirtualItems()
      .map((each) => ({ index: each.index, row: rows()[each.index]! }))
  )
  // Empty rows above and below the ones drawn hold the scroll's height.
  const before = () => virtualizer.getVirtualItems()[0]?.start ?? 0
  const after = () =>
    virtualizer.getTotalSize() -
    (virtualizer.getVirtualItems().at(-1)?.end ?? 0)

  return (
    <div sx={page.example}>
      <div sx={styles.root}>
        <div sx={styles.frame}>
          <Table
            ref={(own: HTMLTableElement) => {
              element = own
            }}
            sx={styles.table}
          >
            <TableHeader sx={styles.header}>
              <For each={table.getHeaderGroups()}>
                {(headerGroup) => (
                  <TableRow>
                    <For each={headerGroup.headers}>
                      {(header) => (
                        <TableHead>
                          <Show when={!header.isPlaceholder}>
                            <FlexRender header={header} />
                          </Show>
                        </TableHead>
                      )}
                    </For>
                  </TableRow>
                )}
              </For>
            </TableHeader>
            <TableBody>
              <Show when={before() > 0}>
                <tr aria-hidden="true" style={{ height: `${before()}px` }} />
              </Show>
              <For each={drawn()} keyed={(each) => each.row.id}>
                {(each) => (
                  <TableRow
                    ref={virtualizer.measureElement}
                    data-index={each().index}
                  >
                    <For each={each().row.getAllCells()}>
                      {(cell) => (
                        <TableCell>
                          <FlexRender cell={cell} />
                        </TableCell>
                      )}
                    </For>
                  </TableRow>
                )}
              </For>
              <Show when={after() > 0}>
                <tr aria-hidden="true" style={{ height: `${after()}px` }} />
              </Show>
            </TableBody>
          </Table>
        </div>
        <p sx={styles.caption}>
          {rows().length.toLocaleString("en-US")} payments, {drawn().length}{" "}
          rows drawn.
        </p>
      </div>
    </div>
  )
}
