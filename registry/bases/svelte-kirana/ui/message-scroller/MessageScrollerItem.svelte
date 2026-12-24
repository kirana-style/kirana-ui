<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MessageScroller } from "@kirana-ui/svelte/message-scroller"

  import { messageScroller } from "../../../../styles/message-scroller.styles"

  /**
   * A message, or a turn: `messageId` is the primitive's `value` and `scrollAnchor` its `anchor`.
   * It writes upstream's `data-message-id` and `data-scroll-anchor` beside the primitive's own.
   */
  let {
    messageId,
    scrollAnchor = false,
    class: className,
    children,
    ...rest
  }: {
    messageId?: string | undefined
    scrollAnchor?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<MessageScroller.Item
  data-slot="message-scroller-item"
  data-message-id={messageId}
  data-scroll-anchor={scrollAnchor ? "true" : "false"}
  value={messageId}
  anchor={scrollAnchor}
  {...rest}
  sx={[messageScroller.item, className as Sx]}
>
  {@render children?.()}
</MessageScroller.Item>
