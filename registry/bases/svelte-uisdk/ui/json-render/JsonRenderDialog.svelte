<script lang="ts">
  import { getByPath } from "@json-render/core"
  import { getStateContext } from "@json-render/svelte"

  import { jsonRender } from "../../../../styles/json-render.styles"
  import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
  } from "../dialog"
  import type { ElementProps } from "./context.svelte"

  let { props, children }: ElementProps<"Dialog"> = $props()
  // The state's reactive copy: json-render's `getStateValue()` reads its store, which no effect
  // follows.
  const store = getStateContext()
  const open = $derived(Boolean(getByPath(store.state, props.openPath)))
</script>

<Dialog
  {open}
  onOpenChange={(details: { open: boolean }) =>
    store.set(props.openPath, details.open)
  }
>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>{props.title}</DialogTitle>
      {#if props.description}
        <DialogDescription>{props.description}</DialogDescription>
      {/if}
    </DialogHeader>
    <div sx={jsonRender.body}>
      {@render children?.()}
    </div>
  </DialogContent>
</Dialog>
