<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { onDestroy } from "svelte"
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
    onAtTopChange,
    onAtBottomChange,
    ...rest
  }: {
    class?: ClassValue | null
    children?: Snippet
    onAtTopChange?: (atTop: boolean, details: ChangeDetails) => void
    onAtBottomChange?: (atBottom: boolean, details: ChangeDetails) => void
    [attribute: string]: unknown
  } = $props()

  const outer = readMessageScrollerContext()
  const context = outer ?? provideMessageScrollerContext(createMessageScrollerContext())
  if (!outer) onDestroy(context.destroy)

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
  onAtTopChange={(atTop: boolean, details: ChangeDetails) => {
    context.syncVisibility()
    onAtTopChange?.(atTop, details)
  }}
  onAtBottomChange={(atBottom: boolean, details: ChangeDetails) => {
    context.syncVisibility()
    onAtBottomChange?.(atBottom, details)
  }}
  {...rest}
  sx={[messageScroller.root, className as Sx]}
>
  <!-- PF-116: an attachment on the part is dropped, so its element is drawn here to observe it. -->
  {#snippet child({ props }: { props: Record<string, unknown> })}
    <div {...props} {@attach observe}>
      {@render children?.()}
    </div>
  {/snippet}
</MessageScroller.Root>
