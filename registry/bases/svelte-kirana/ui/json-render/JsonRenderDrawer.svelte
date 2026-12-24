<script lang="ts">
  import { getByPath } from "@json-render/core"
  import { getStateContext } from "@json-render/svelte"

  import { jsonRender } from "../../../../styles/json-render.styles"
  import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
  } from "../drawer"
  import type { ElementProps } from "./context.svelte"

  let { props, children }: ElementProps<"Drawer"> = $props()
  // The state's reactive copy: json-render's `getStateValue()` reads its store, which no effect
  // follows.
  const store = getStateContext()
  const open = $derived(Boolean(getByPath(store.state, props.openPath)))
</script>

<Drawer
  {open}
  onOpenChange={(details: { open: boolean | undefined }) =>
    store.set(props.openPath, details.open ?? false)
  }
>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>{props.title}</DrawerTitle>
      {#if props.description}
        <DrawerDescription>{props.description}</DrawerDescription>
      {/if}
    </DrawerHeader>
    <div sx={jsonRender.drawerBody}>
      {@render children?.()}
    </div>
  </DrawerContent>
</Drawer>
