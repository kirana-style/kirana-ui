<script lang="ts">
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
  import { useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Pagination"> = $props()
  const page = useValue(
    () => props.page,
    () => bindings?.page,
    () => 1
  )
  const total = $derived(Math.max(1, props.totalPages ?? 1))
  const pages = $derived(paginationRange(page.value, total))

  function go(next: number) {
    if (next < 1 || next > total || next === page.value) return
    page.set(next)
    emit("change")
  }
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious
        aria-disabled={page.value <= 1 || undefined}
        onclick={() => go(page.value - 1)}
      />
    </PaginationItem>
    {#each pages as entry, index (`${entry}-${index}`)}
      <PaginationItem>
        {#if entry === "ellipsis"}
          <PaginationEllipsis />
        {:else}
          <PaginationLink
            isActive={entry === page.value}
            onclick={() => go(entry)}
          >
            {entry}
          </PaginationLink>
        {/if}
      </PaginationItem>
    {/each}
    <PaginationItem>
      <PaginationNext
        aria-disabled={page.value >= total || undefined}
        onclick={() => go(page.value + 1)}
      />
    </PaginationItem>
  </PaginationContent>
</Pagination>
