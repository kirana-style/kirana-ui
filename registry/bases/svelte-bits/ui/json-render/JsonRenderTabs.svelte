<script lang="ts">
  import { Tabs, TabsList, TabsTrigger } from "../tabs"
  import { useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit, children }: ElementProps<"Tabs"> = $props()
  const tab = useValue(
    () => props.value ?? props.defaultValue,
    () => bindings?.value,
    () => props.tabs?.[0]?.value ?? ""
  )

  function choose(next: string | null | undefined) {
    tab.set(next ?? "")
    emit("change")
  }
</script>

<Tabs
  value={tab.value}
  onValueChange={(details: { value: string | null | undefined }) =>
    choose(details.value)
  }
>
  <TabsList>
    {#each props.tabs ?? [] as item (item.value)}
      <TabsTrigger value={item.value}>{item.label}</TabsTrigger>
    {/each}
  </TabsList>
  {@render children?.()}
</Tabs>
