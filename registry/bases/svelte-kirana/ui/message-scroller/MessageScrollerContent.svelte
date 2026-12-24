<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MessageScroller } from "@kirana-ui/svelte/message-scroller"

  import { messageScroller } from "../../../../styles/message-scroller.styles"

  let {
    class: className,
    children,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<MessageScroller.Content
  data-slot="message-scroller-content"
  {...rest}
  sx={[messageScroller.content, className as Sx]}
>
  {@render children?.()}
</MessageScroller.Content>
