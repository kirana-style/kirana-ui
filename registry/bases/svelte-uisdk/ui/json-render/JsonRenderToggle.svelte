<script lang="ts">
  import { Toggle } from "../toggle"
  import { useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Toggle"> = $props()
  const state = useValue(
    () => props.pressed,
    () => bindings?.pressed,
    () => false
  )

  function change(next: boolean) {
    state.set(next === true)
    emit("change")
  }
</script>

<Toggle
  variant={props.variant ?? "default"}
  pressed={state.value}
  onPressedChange={change}
>
  {props.label}
</Toggle>
