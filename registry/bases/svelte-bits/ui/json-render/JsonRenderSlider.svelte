<script lang="ts">
  import { jsonRender } from "../../../../styles/json-render.styles"
  import { Field, FieldLabel } from "../field"
  import { Slider } from "../slider"
  import { useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Slider"> = $props()
  const id = $props.id()
  const min = $derived(props.min ?? 0)
  const amount = useValue(
    () => props.value,
    () => bindings?.value,
    () => min
  )

  function slide(next: number | number[] | undefined) {
    amount.set(Array.isArray(next) ? (next[0] ?? min) : (next ?? min))
    emit("change")
  }
</script>

<Field>
  {#if props.label}
    <div sx={jsonRender.row}>
      <FieldLabel {id}>{props.label}</FieldLabel>
      <span sx={jsonRender.muted}>{amount.value}</span>
    </div>
  {/if}
  <!-- A list of one: the slider draws a thumb per value, and takes a lone number as a range. -->
  <Slider
    aria-labelledby={props.label ? id : undefined}
    bind:value={() => [amount.value], slide}
    {min}
    max={props.max ?? 100}
    step={props.step ?? 1}
  />
</Field>
