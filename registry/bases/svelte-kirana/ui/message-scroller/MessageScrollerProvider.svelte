<script lang="ts">
  import type { Snippet } from "svelte"

  import {
    createMessageScrollerContext,
    provideMessageScrollerContext,
  } from "./context"
  import type { MessageScrollerDefaultScrollPosition } from "./context"

  /**
   * The scroller's options and what its hooks read, for the `MessageScroller` inside it and the
   * components beside it: `autoScroll` follows a reply while the end is in view,
   * `defaultScrollPosition` is where it opens, `scrollEdgeThreshold` how near an end counts as at
   * it, `scrollPreviousItemPeek` how much of the message before an anchored turn stays in view, and
   * `scrollMargin` the space kept above a message brought to the top. It draws no element.
   */
  let {
    autoScroll = false,
    defaultScrollPosition = "end",
    scrollEdgeThreshold = 8,
    scrollPreviousItemPeek = 64,
    scrollMargin = 0,
    children,
  }: {
    autoScroll?: boolean | undefined
    defaultScrollPosition?: MessageScrollerDefaultScrollPosition | undefined
    scrollEdgeThreshold?: number | undefined
    scrollPreviousItemPeek?: number | undefined
    scrollMargin?: number | undefined
    children?: Snippet | undefined
  } = $props()

  provideMessageScrollerContext(
    createMessageScrollerContext({
      get autoScroll() {
        return autoScroll
      },
      get defaultScrollPosition() {
        return defaultScrollPosition
      },
      get scrollEdgeThreshold() {
        return scrollEdgeThreshold
      },
      get scrollPreviousItemPeek() {
        return scrollPreviousItemPeek
      },
      get scrollMargin() {
        return scrollMargin
      },
    })
  )
</script>

{@render children?.()}
