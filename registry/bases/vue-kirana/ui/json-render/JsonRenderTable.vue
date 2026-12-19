<script setup lang="ts">
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../table"
import { elementProps } from "./context"

defineProps(elementProps<"Table">())
</script>

<template>
  <Table>
    <TableCaption v-if="props.caption">{{ props.caption }}</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead v-for="(column, index) in props.columns" :key="index">
          {{ column }}
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="(row, index) in props.rows" :key="index">
        <TableCell v-for="(cell, column) in row" :key="column">
          {{ String(cell) }}
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
