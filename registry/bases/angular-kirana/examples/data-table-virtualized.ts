import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  viewChild,
  viewChildren,
} from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import {
  FlexRender,
  createColumnHelper,
  createSortedRowModel,
  injectTable,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
} from "@tanstack/angular-table"
import { injectVirtualizer } from "@tanstack/angular-virtual"

import { IconPlaceholder } from "../../../icons/angular"
import { radius, theme } from "../../../core/tokens"
import {
  containerSize,
  fontSize,
  fontWeight,
  lineHeight,
  space,
} from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import { Button } from "../ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"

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

// The columns hold the data and how each sorts; the template draws the cells that are more than
// their value (the sorting buttons, the status, the amount), by column id.
const columns = columnHelper.columns([
  columnHelper.accessor("status", { header: "Status" }),
  columnHelper.accessor("email", { header: "Email", sortFn: "alphanumeric" }),
  columnHelper.accessor("amount", { header: "Amount", sortFn: "basic" }),
])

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

@Component({
  selector: "data-table-virtualized",
  imports: [
    Button,
    FlexRender,
    IconPlaceholder,
    SxDirective,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.root">
        <div [sx]="styles.frame">
          <div kuiTable #scroller [sx]="styles.table">
            <thead kuiTableHeader [sx]="styles.header">
              @for (
                headerGroup of table.getHeaderGroups();
                track headerGroup.id
              ) {
                <tr kuiTableRow>
                  @for (header of headerGroup.headers; track header.id) {
                    <th kuiTableHead>
                      @if (!header.isPlaceholder) {
                        @switch (header.column.id) {
                          @case ("email") {
                            <button
                              kuiButton
                              variant="ghost"
                              (click)="
                                header.column.toggleSorting(
                                  header.column.getIsSorted() === 'asc'
                                )
                              "
                            >
                              Email
                              <svg
                                iconPlaceholder
                                lucide="ArrowUpDownIcon"
                                tabler="IconArrowsSort"
                                hugeicons="ArrowUpDownIcon"
                                phosphor="ArrowsDownUpIcon"
                                remixicon="RiArrowUpDownLine"
                              ></svg>
                            </button>
                          }
                          @case ("amount") {
                            <div [sx]="styles.right">
                              <button
                                kuiButton
                                variant="ghost"
                                (click)="
                                  header.column.toggleSorting(
                                    header.column.getIsSorted() === 'asc'
                                  )
                                "
                              >
                                Amount
                                <svg
                                  iconPlaceholder
                                  lucide="ArrowUpDownIcon"
                                  tabler="IconArrowsSort"
                                  hugeicons="ArrowUpDownIcon"
                                  phosphor="ArrowsDownUpIcon"
                                  remixicon="RiArrowUpDownLine"
                                ></svg>
                              </button>
                            </div>
                          }
                          @default {
                            <ng-container
                              *flexRenderHeader="header; let content"
                              >{{ content }}</ng-container
                            >
                          }
                        }
                      }
                    </th>
                  }
                </tr>
              }
            </thead>
            <tbody kuiTableBody>
              <!-- Empty rows above and below the ones drawn hold the scroll's height. -->
              @if (before() > 0) {
                <tr aria-hidden="true" [style.height.px]="before()"></tr>
              }
              @for (each of drawn(); track each.row.id) {
                <tr kuiTableRow #row [attr.data-index]="each.index">
                  @for (cell of each.row.getAllCells(); track cell.id) {
                    <td kuiTableCell>
                      @switch (cell.column.id) {
                        @case ("status") {
                          <div [sx]="styles.status">
                            {{ each.row.original.status }}
                          </div>
                        }
                        @case ("amount") {
                          <div [sx]="styles.amount">
                            {{ formatted(each.row.original.amount) }}
                          </div>
                        }
                        @default {
                          <ng-container *flexRenderCell="cell; let content">{{
                            content
                          }}</ng-container>
                        }
                      }
                    </td>
                  }
                </tr>
              }
              @if (after() > 0) {
                <tr aria-hidden="true" [style.height.px]="after()"></tr>
              }
            </tbody>
          </div>
        </div>
        <p [sx]="styles.caption">
          {{ count() }} payments, {{ drawn().length }} rows drawn.
        </p>
      </div>
    </div>
  `,
})
export default class DataTableVirtualized {
  // The table keeps its own sorting (TanStack Table 9's atoms, which Angular's adapter makes
  // signals), where React's holds it in a state of its own.
  protected readonly table = injectTable(() => ({ features, data, columns }))
  protected readonly rows = computed(() => this.table.getRowModel().rows)
  // The table's container, which scrolls: Table draws it around the table.
  private readonly scroller = viewChild("scroller", { read: ElementRef })

  protected readonly virtualizer = injectVirtualizer(() => ({
    scrollElement: this.scroller()?.nativeElement as HTMLElement | undefined,
    count: this.rows().length,
    estimateSize: () => 37,
    overscan: 10,
  }))

  protected readonly drawn = computed(() =>
    this.virtualizer
      .getVirtualItems()
      .map((each) => ({ index: each.index, row: this.rows()[each.index]! }))
  )
  // Empty rows above and below the ones drawn hold the scroll's height.
  protected readonly before = computed(
    () => this.virtualizer.getVirtualItems()[0]?.start ?? 0
  )
  protected readonly after = computed(
    () =>
      this.virtualizer.getTotalSize() -
      (this.virtualizer.getVirtualItems().at(-1)?.end ?? 0)
  )
  protected readonly count = computed(() =>
    this.rows().length.toLocaleString("en-US")
  )

  private readonly rowElements = viewChildren("row", { read: ElementRef })

  protected readonly styles = styles
  protected readonly page = page

  constructor() {
    // Each row drawn is measured, and followed as its size changes.
    afterRenderEffect(() => {
      for (const row of this.rowElements())
        this.virtualizer.measureElement(row.nativeElement as HTMLElement)
    })
  }

  protected formatted(amount: number) {
    return currency.format(amount)
  }
}
