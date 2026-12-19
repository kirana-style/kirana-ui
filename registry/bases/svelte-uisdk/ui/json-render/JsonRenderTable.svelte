<script lang="ts">
  import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "../table"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Table"> = $props()
</script>

<Table>
  {#if props.caption}
    <TableCaption>{props.caption}</TableCaption>
  {/if}
  <TableHeader>
    <TableRow>
      {#each props.columns ?? [] as column, index (index)}
        <TableHead>{column}</TableHead>
      {/each}
    </TableRow>
  </TableHeader>
  <TableBody>
    {#each props.rows ?? [] as row, index (index)}
      <TableRow>
        {#each row as cell, column (column)}
          <TableCell>{String(cell)}</TableCell>
        {/each}
      </TableRow>
    {/each}
  </TableBody>
</Table>
