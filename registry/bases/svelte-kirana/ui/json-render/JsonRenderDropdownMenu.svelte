<script lang="ts">
  import { getStateContext } from "@json-render/svelte"

  import { Button } from "../button"
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "../dropdown-menu"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"DropdownMenu"> = $props()
  const store = getStateContext()

  function choose(value: string) {
    const path = bindings?.value
    if (path) store.set(path, value)
    emit("select")
  }
</script>

<DropdownMenu>
  <DropdownMenuTrigger>
    {#snippet asChild(trigger)}
      <Button {...trigger()} type="button" variant="outline">
        {props.label}
      </Button>
    {/snippet}
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    {#each props.items ?? [] as item (item.value)}
      <DropdownMenuItem onclick={() => choose(item.value)}>
        {item.label}
      </DropdownMenuItem>
    {/each}
  </DropdownMenuContent>
</DropdownMenu>
