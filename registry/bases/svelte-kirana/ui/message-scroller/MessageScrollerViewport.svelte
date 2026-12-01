<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MessageScroller } from "@kirana-ui/svelte/message-scroller"

  import { messageScroller } from "../../../../styles/message-scroller.styles"
  import { readMessageScrollerContext } from "./context"

  /**
   * What scrolls. `preserveScrollOnPrepend` (default true) is the root's `keepPlace`: messages
   * put above leave the one being read where it was.
   */
  let {
    preserveScrollOnPrepend = true,
    class: className,
    onscroll,
    children,
    ...rest
  }: {
    preserveScrollOnPrepend?: boolean
    class?: ClassValue | null
    onscroll?: (event: Event) => void
    children?: Snippet
    [attribute: string]: unknown
  } = $props()

  const context = readMessageScrollerContext()
  if (!context)
    throw new Error("MessageScrollerViewport must be used within a MessageScrollerProvider.")

  $effect.pre(() => {
    context.setKeepPlace(preserveScrollOnPrepend)
  })

  // A message that grows or is added moves what is in view without a scroll.
  function observe(element: HTMLElement) {
    context!.viewport.current = element
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => context!.syncVisibility())
    observer.observe(element)
    const content = element.firstElementChild
    if (content) observer.observe(content)
    return () => {
      observer.disconnect()
      if (context!.viewport.current === element) context!.viewport.current = null
    }
  }
</script>

<MessageScroller.Viewport
  data-slot="message-scroller-viewport"
  onscroll={(event: Event) => {
    context.syncVisibility()
    onscroll?.(event)
  }}
  {...rest}
  sx={[messageScroller.viewport, className as Sx]}
>
  <!-- PF-116: an attachment on the part is dropped, so its element is drawn here to keep it. -->
  {#snippet child({ props }: { props: Record<string, unknown> })}
    <div {...props} {@attach observe}>
      {@render children?.()}
    </div>
  {/snippet}
</MessageScroller.Viewport>
