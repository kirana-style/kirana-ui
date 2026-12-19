<script lang="ts">
  import { Button } from "../button"
  import { ButtonGroup } from "../button-group"
  import { useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"ButtonGroup"> = $props()
  const selected = useValue(
    () => props.selected,
    () => bindings?.selected,
    () => props.buttons?.[0]?.value ?? ""
  )

  function choose(value: string) {
    selected.set(value)
    emit("change")
  }
</script>

<ButtonGroup>
  {#each props.buttons ?? [] as button (button.value)}
    <Button
      type="button"
      variant={button.value === selected.value ? "default" : "outline"}
      aria-pressed={button.value === selected.value}
      onclick={() => choose(button.value)}
    >
      {button.label}
    </Button>
  {/each}
</ButtonGroup>
