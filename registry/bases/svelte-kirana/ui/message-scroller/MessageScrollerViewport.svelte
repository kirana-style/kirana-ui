<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MessageScroller } from "@kirana-ui/svelte/message-scroller"

  import { messageScroller } from "../../../../styles/message-scroller.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { readMessageScrollerContext } from "./context"

  /**
   * What scrolls: a region named from the labels provider, "Messages", unless given an
   * `aria-label`. `preserveScrollOnPrepend` (default true) is the root's `keepPlace`: messages put
   * above leave the one being read where it was.
   */
  let {
    preserveScrollOnPrepend = true,
    class: className,
    children,
    ...rest
  }: {
    preserveScrollOnPrepend?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("messageScroller")
  const context = readMessageScrollerContext()
  if (!context)
    throw new Error(
      "MessageScrollerViewport must be used within a MessageScrollerProvider."
    )

  $effect.pre(() => {
    context.setKeepPlace(preserveScrollOnPrepend)
  })
</script>

<MessageScroller.Viewport
  data-slot="message-scroller-viewport"
  aria-label={labels().label}
  {...rest}
  sx={[messageScroller.viewport, className as Sx]}
>
  {@render children?.()}
</MessageScroller.Viewport>
