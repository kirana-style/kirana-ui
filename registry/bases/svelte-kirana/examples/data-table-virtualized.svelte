<script lang="ts">
  import {
    FlexRender,
    createColumnHelper,
    createSortedRowModel,
    createTable,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_basic,
    tableFeatures,
  } from "@tanstack/svelte-table"
  import { createVirtualizer } from "@tanstack/svelte-virtual"
  import { css } from "@kirana-style/core"
  import { untrack } from "svelte"

  import IconPlaceholder from "../../../icons/IconPlaceholder.svelte"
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

  // The columns hold the data and how each sorts; the template draws the cells that are more than
  // their value (the sorting buttons, the status, the amount), by column id.
  const columns = columnHelper.columns([
    columnHelper.accessor("status", { header: "Status" }),
    columnHelper.accessor("email", { header: "Email", sortFn: "alphanumeric" }),
    columnHelper.accessor("amount", { header: "Amount", sortFn: "basic" }),
  ])

  // The table keeps its own sorting (TanStack Table 9's atoms, which Svelte's adapter makes
  // reactive), where React's holds it in a state of its own.
  const table = createTable({ features, data, columns })
  const rows = $derived(table.getRowModel().rows)

  // The table's container, which scrolls: Table draws it around the table.
  let scroller = $state<HTMLElement | null>(null)

  const virtualizer = createVirtualizer<HTMLElement, HTMLTableRowElement>({
    count: data.length,
    getScrollElement: () => scroller,
    estimateSize: () => 37,
    overscan: 10,
  })
  // The virtualizer itself, read where its changes are not followed.
  const instance = () => untrack(() => $virtualizer)

  // The container once it is in the page, and how many rows there are.
  $effect.pre(() => {
    const element = scroller
    const options = { count: rows.length, getScrollElement: () => element }
    instance().setOptions(options)
  })

  const drawn = $derived($virtualizer.getVirtualItems())
  // Empty rows above and below the ones drawn hold the scroll's height.
  const before = $derived(drawn[0]?.start ?? 0)
  const after = $derived($virtualizer.getTotalSize() - (drawn.at(-1)?.end ?? 0))

  const container = (element: HTMLElement) => {
    scroller = element.parentElement
  }
  const measure = (element: HTMLTableRowElement) =>
    instance().measureElement(element)
</script>

<div sx={page.example}>
  <div sx={styles.root}>
    <div sx={styles.frame}>
      <Table {@attach container} sx={styles.table}>
        <TableHeader sx={styles.header}>
          {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
            <TableRow>
              {#each headerGroup.headers as header (header.id)}
                <TableHead>
                  {#if !header.isPlaceholder}
                    {#if header.column.id === "email"}
                      <Button
                        variant="ghost"
                        onclick={() =>
                          header.column.toggleSorting(
                            header.column.getIsSorted() === "asc"
                          )
                        }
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
                    {:else if header.column.id === "amount"}
                      <div sx={styles.right}>
                        <Button
                          variant="ghost"
                          onclick={() =>
                            header.column.toggleSorting(
                              header.column.getIsSorted() === "asc"
                            )
                          }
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
                    {:else}
                      <FlexRender {header} />
                    {/if}
                  {/if}
                </TableHead>
              {/each}
            </TableRow>
          {/each}
        </TableHeader>
        <TableBody>
          {#if before > 0}
            <tr aria-hidden="true" style:height={`${before}px`}></tr>
          {/if}
          {#each drawn as each (rows[each.index]!.id)}
            {const row = $derived(rows[each.index]!)}
            <TableRow {@attach measure} data-index={each.index}>
              {#each row.getAllCells() as cell (cell.id)}
                <TableCell>
                  {#if cell.column.id === "status"}
                    <div sx={styles.status}>{row.original.status}</div>
                  {:else if cell.column.id === "amount"}
                    <div sx={styles.amount}>
                      {currency.format(row.original.amount)}
                    </div>
                  {:else}
                    <FlexRender {cell} />
                  {/if}
                </TableCell>
              {/each}
            </TableRow>
          {/each}
          {#if after > 0}
            <tr aria-hidden="true" style:height={`${after}px`}></tr>
          {/if}
        </TableBody>
      </Table>
    </div>
    <p sx={styles.caption}>
      {rows.length.toLocaleString("en-US")} payments, {drawn.length} rows drawn.
    </p>
  </div>
</div>
