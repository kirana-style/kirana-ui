<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group"
  import { useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"ToggleGroup"> = $props()
  const multiple = $derived(props.type === "multiple")
  const choice = useValue(
    () => props.value,
    () => bindings?.value,
    () => (multiple ? "" : (props.items?.[0]?.value ?? ""))
  )
  const pressed = $derived(choice.value.split(",").filter(Boolean))

  function change(next: string[] | undefined) {
    // One stays pressed in a single group, as json-render's own does: the group shows the value it
    // is given, so a press that would leave none is refused by not writing it.
    if (!next || (!multiple && next.length === 0)) return
    choice.set(next.join(","))
    emit("change")
  }
</script>

<ToggleGroup
  {multiple}
  value={pressed}
  onValueChange={(details: { value: string[] }) => change(details.value)}
>
  {#each props.items ?? [] as item (item.value)}
    <ToggleGroupItem value={item.value}>{item.label}</ToggleGroupItem>
  {/each}
</ToggleGroup>
