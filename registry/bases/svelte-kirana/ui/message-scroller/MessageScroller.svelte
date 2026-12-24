<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { ChangeDetails } from "@kirana-ui/svelte"
  import { MessageScroller } from "@kirana-ui/svelte/message-scroller"

  import { messageScroller } from "../../../../styles/message-scroller.styles"
  import {
    createMessageScrollerContext,
    provideMessageScrollerContext,
    readMessageScrollerContext,
  } from "./context"

  /**
   * The frame: the primitive's root given its provider's options and `actionsRef`, or its own
   * provider's when it has none.
   */
  let {
    class: className,
    children,
    onCurrentItemChange,
    onItemsInViewChange,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    onCurrentItemChange?:
      | ((value: string | null, details: ChangeDetails) => void)
      | undefined
    onItemsInViewChange?:
      | ((values: readonly string[], details: ChangeDetails) => void)
      | undefined
    [attribute: string]: unknown
  } = $props()

  const outer = readMessageScrollerContext()
  const context =
    outer ?? provideMessageScrollerContext(createMessageScrollerContext())

  // The root's `data-at-top` and `data-at-bottom` are what the scrollable hook reads.
  function observe(element: Element) {
    const read = () =>
      context.setScrollable({
        start: !element.hasAttribute("data-at-top"),
        end: !element.hasAttribute("data-at-bottom"),
      })
    read()
    const observer = new MutationObserver(read)
    observer.observe(element, {
      attributes: true,
      attributeFilter: ["data-at-top", "data-at-bottom"],
    })
    return () => observer.disconnect()
  }
</script>

<MessageScroller.Root
  data-slot="message-scroller"
  initial={context.initial}
  threshold={context.threshold}
  follow={context.follow}
  peek={context.peek}
  scrollMargin={context.scrollMargin}
  keepPlace={context.keepPlace}
  actionsRef={context.actions}
  onCurrentItemChange={(value: string | null, details: ChangeDetails) => {
    context.setCurrentAnchorId(value)
    onCurrentItemChange?.(value, details)
  }}
  onItemsInViewChange={(values: readonly string[], details: ChangeDetails) => {
    context.setVisibleMessageIds(values)
    onItemsInViewChange?.(values, details)
  }}
  {...rest}
  sx={[messageScroller.root, className as Sx]}
  {@attach observe}
>
  {@render children?.()}
</MessageScroller.Root>
