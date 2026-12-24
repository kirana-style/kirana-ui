<script lang="ts">
  import { css } from "@kirana-style/core"
  import { createVirtualizer } from "@tanstack/svelte-virtual"
  import { untrack } from "svelte"

  import { CommandItem } from "../../ui/command"

  type Row = { value: string; label: string }

  /** The commands in view, in the list around them. */
  let {
    shown,
    scrollTo,
  }: {
    shown: readonly Row[]
    scrollTo: { current: (index: number) => void }
  } = $props()

  const styles = {
    // As tall as every command together: what the list scrolls through.
    sizer: css({ position: "relative", width: "100%" }),
    // The commands drawn, moved down to their place among all of them.
    window: css({
      position: "absolute",
      insetBlockStart: 0,
      insetInlineStart: 0,
      width: "100%",
    }),
  }

  let sizer = $state<HTMLDivElement>()
  // The command list a row is in: what scrolls.
  const list = () =>
    sizer?.closest<HTMLElement>('[data-slot="command-list"]') ?? null
  // The commands start below the list's padding and the group's, which each style sets.
  let offset = $state(0)

  const virtualizer = createVirtualizer<HTMLElement, HTMLElement>({
    count: untrack(() => shown.length),
    getScrollElement: list,
    estimateSize: () => 32,
    overscan: 8,
  })
  // The virtualizer itself, read where its changes are not followed.
  const instance = () => untrack(() => $virtualizer)

  // How many commands the search left, and the offset once it is read: before the rows are drawn,
  // so they are never drawn for commands that are gone.
  $effect.pre(() => {
    const options = { count: shown.length, scrollMargin: offset }
    instance().setOptions(options)
  })

  $effect(() => {
    const scroller = list()
    if (scroller && sizer)
      offset =
        sizer.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop
    scrollTo.current = (index) => instance().scrollToIndex(index)
    return () => {
      scrollTo.current = () => {}
    }
  })

  // Each search starts at its first command.
  $effect(() => {
    void shown
    untrack(() => list()?.scrollTo({ top: 0 }))
  })

  const drawn = $derived($virtualizer.getVirtualItems())
  const measure = (element: HTMLElement) => instance().measureElement(element)
</script>

<div
  bind:this={sizer}
  sx={styles.sizer}
  style:height={`${$virtualizer.getTotalSize()}px`}
>
  <div
    sx={styles.window}
    style:transform={`translateY(${(drawn[0]?.start ?? offset) - offset}px)`}
  >
    {#each drawn as each (shown[each.index]?.value)}
      {const command = $derived(shown[each.index]!)}
      <CommandItem
        {@attach measure}
        data-index={each.index}
        index={each.index}
        value={command.value}
      >
        {command.label}
      </CommandItem>
    {/each}
  </div>
</div>
