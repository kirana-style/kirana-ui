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
  // A refused press counts here, so the group is given its value again: each base's group has
  // already unpressed the item itself, and takes a value from its parent only once that write is
  // done, so the count moves a microtask later.
  let refused = $state(0)
  const pressed = $derived.by(() => {
    void refused
    return choice.value.split(",").filter(Boolean)
  })

  function change(next: string[] | undefined) {
    // A single group's value keeps one item, as json-render's own does: a press that would leave
    // none is not written.
    if (!next || (!multiple && next.length === 0)) {
      queueMicrotask(() => (refused += 1))
      return
    }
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
