<script lang="ts">
  import { css } from "@kirana-style/core"
  import { createVirtualizer } from "@tanstack/svelte-virtual"
  import { untrack } from "svelte"

  import { ComboboxItem } from "../../ui/combobox"

  type Row = { value: string; label: string }

  /**
   * The rows in view, in the list around them. It is in the page while the list is, so each opening
   * starts a virtualizer of its own.
   */
  let {
    shown,
    scrollTo,
  }: {
    shown: readonly Row[]
    scrollTo: { current: (index: number) => void }
  } = $props()

  const styles = {
    // As tall as every row together: what the list scrolls through.
    sizer: css({ position: "relative", width: "100%" }),
    // The rows drawn, moved down to their place among all of them.
    window: css({
      position: "absolute",
      insetBlockStart: 0,
      insetInlineStart: 0,
      width: "100%",
    }),
  }

  let sizer = $state<HTMLDivElement>()
  // The rows start below the list's padding, which each style sets.
  let padding = $state(0)

  const virtualizer = createVirtualizer<HTMLElement, HTMLElement>({
    count: untrack(() => shown.length),
    getScrollElement: () => sizer?.parentElement ?? null,
    estimateSize: () => 32,
    overscan: 8,
  })
  // The virtualizer itself, read where its changes are not followed.
  const instance = () => untrack(() => $virtualizer)

  // How many rows the search left, and the padding once it is read: before the rows are drawn, so
  // they are never drawn for rows that are gone.
  $effect.pre(() => {
    const options = { count: shown.length, scrollMargin: padding }
    instance().setOptions(options)
  })

  $effect(() => {
    const list = sizer?.parentElement
    if (list) padding = parseFloat(getComputedStyle(list).paddingTop)
    scrollTo.current = (index) => instance().scrollToIndex(index)
    return () => {
      scrollTo.current = () => {}
    }
  })

  // A new search starts at its first row.
  $effect(() => {
    void shown
    untrack(() => sizer?.parentElement?.scrollTo({ top: 0 }))
  })

  const drawn = $derived($virtualizer.getVirtualItems())
  const measure = (element: HTMLElement) => instance().measureElement(element)
</script>

<div bind:this={sizer} sx={styles.sizer} style:height={`${$virtualizer.getTotalSize()}px`}>
  <div sx={styles.window} style:transform={`translateY(${(drawn[0]?.start ?? padding) - padding}px)`}>
    <!-- Keyed by place and value: the list keeps the place a row first had, so a row kept while
      the filter moves it would answer to its old one; and an item keeps the value it was first
      given, so a place the filter gives to another value is a new item. -->
    {#each drawn as each (`${each.index}:${shown[each.index]?.value}`)}
      {const row = $derived(shown[each.index]!)}
      <ComboboxItem {@attach measure} data-index={each.index} index={each.index} value={row}>
        {row.label}
      </ComboboxItem>
    {/each}
  </div>
</div>
