<script setup lang="ts">
import { computed } from "vue"
import { paginationRange } from "../../../../lib/json-render"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../pagination"
import { elementProps, useValue } from "./context"

const context = defineProps(elementProps<"Pagination">())
const page = useValue(
  () => context.props.page,
  () => context.bindings?.page,
  1
)
const total = computed(() => Math.max(1, context.props.totalPages ?? 1))
const pages = computed(() => paginationRange(page.value.value, total.value))

function go(next: number) {
  if (next < 1 || next > total.value || next === page.value.value) return
  page.set(next)
  context.emit("change")
}
</script>

<template>
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious
          :aria-disabled="page.value.value <= 1 || undefined"
          @click="go(page.value.value - 1)"
        />
      </PaginationItem>
      <PaginationItem
        v-for="(entry, index) in pages"
        :key="`${entry}-${index}`"
      >
        <PaginationEllipsis v-if="entry === 'ellipsis'" />
        <PaginationLink
          v-else
          :is-active="entry === page.value.value"
          @click="go(entry)"
        >
          {{ entry }}
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext
          :aria-disabled="page.value.value >= total || undefined"
          @click="go(page.value.value + 1)"
        />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</template>
