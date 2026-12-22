import * as React from "react"
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import type { SortingState } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { css } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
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

function SortButton({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  return (
    <Button variant="ghost" onClick={onClick}>
      {label}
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
  const [sorting, setSorting] = React.useState<SortingState>([])
  // The table's container, which scrolls: Table draws it around the table.
  const [scroller, setScroller] = React.useState<HTMLElement | null>(null)

  const table = useTable({
    features,
    data,
    columns,
    onSortingChange: setSorting,
    state: { sorting },
  })
  const { rows } = table.getRowModel()

  // oxlint-disable-next-line react/incompatible-library -- the virtualizer measures the page itself: the compiler leaves this component as written.
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scroller,
    estimateSize: () => 37,
    overscan: 10,
  })
  const drawn = virtualizer.getVirtualItems()
  // Empty rows above and below the ones drawn hold the scroll's height.
  const before = drawn[0]?.start ?? 0
  const after = virtualizer.getTotalSize() - (drawn.at(-1)?.end ?? 0)

  return (
    <div sx={page.example}>
      <div sx={styles.root}>
        <div sx={styles.frame}>
          <Table
            ref={(element) => setScroller(element?.parentElement ?? null)}
            sx={styles.table}
          >
            <TableHeader sx={styles.header}>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {before > 0 && (
                <tr aria-hidden="true" style={{ height: before }} />
              )}
              {drawn.map((each) => {
                const row = rows[each.index]!
                return (
                  <TableRow
                    key={row.id}
                    ref={virtualizer.measureElement}
                    data-index={each.index}
                  >
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })}
              {after > 0 && <tr aria-hidden="true" style={{ height: after }} />}
            </TableBody>
          </Table>
        </div>
        <p sx={styles.caption}>
          {rows.length.toLocaleString("en-US")} payments, {drawn.length} rows
          drawn.
        </p>
      </div>
    </div>
  )
}
