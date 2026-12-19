<script setup lang="ts">
// Vue's pagination links are links: each has `href="#"`, so it takes focus, and its press stays on
// the page.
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
          href="#"
          :aria-disabled="page.value.value <= 1 || undefined"
          @click.prevent="go(page.value.value - 1)"
        />
      </PaginationItem>
      <PaginationItem
        v-for="(entry, index) in pages"
        :key="`${entry}-${index}`"
      >
        <PaginationEllipsis v-if="entry === 'ellipsis'" />
        <PaginationLink
          v-else
          href="#"
          :is-active="entry === page.value.value"
          @click.prevent="go(entry)"
        >
          {{ entry }}
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext
          href="#"
          :aria-disabled="page.value.value >= total || undefined"
          @click.prevent="go(page.value.value + 1)"
        />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</template>
