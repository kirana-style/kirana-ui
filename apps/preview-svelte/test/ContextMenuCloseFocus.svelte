<!-- Bits UI's context menu around a button, with another control on the page, and the content's own
     `onCloseAutoFocus` where a test passes one. -->
<script lang="ts">
  import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
  } from "@workspace/registry/bases/svelte-bits/ui/context-menu/index.ts"

  let {
    onCloseAutoFocus,
  }: { onCloseAutoFocus?: ((event: Event) => void) | undefined } = $props()
</script>

<button type="button" data-testid="elsewhere">Elsewhere</button>
<ContextMenu>
  <ContextMenuTrigger>
    <p>Right click here</p>
    <button type="button" data-testid="inside">Inside</button>
  </ContextMenuTrigger>
  <ContextMenuContent {onCloseAutoFocus}>
    <ContextMenuItem>Copy</ContextMenuItem>
    <ContextMenuItem>Cut</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
