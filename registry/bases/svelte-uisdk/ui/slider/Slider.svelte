<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import {
    Slider,
    SliderControl,
    SliderIndicator,
    SliderThumb,
    SliderTrack,
  } from "@ui-sdk/svelte/slider"

  import UisdkPart from "../../../../lib/svelte/UisdkPart.svelte"
  import { slider } from "../../../../styles/slider.styles"

  /**
   * ui-sdk's slider, taking Svelte's Ark UI parts' props: `value` (bound, or with `onValueChange`
   * called with `{ value }`) and `defaultValue`, a number or a list, one thumb per value; each thumb
   * is told which value it moves, which ui-sdk does not take from their order. Given `value`, the
   * thumbs are where its owner puts them: with `onValueChange`, a move shows once the owner gives
   * the value back, and without one it is written to `bind:value`.
   */
  let {
    value = $bindable(),
    defaultValue,
    min = 0,
    max = 100,
    onValueChange,
    class: className,
    ...rest
  }: {
    defaultValue?: number | number[] | undefined
    value?: number | number[] | undefined
    min?: number | undefined
    max?: number | undefined
    orientation?: "horizontal" | "vertical" | undefined
    disabled?: boolean | undefined
    // `any`: one value is a number, several a list, and a caller types its handler for its own.
    onValueChange?: ((details: { value: any }) => void) | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  // ui-sdk writes the value it is only given once the callback has not changed it, which would
  // show a move the owner refused: given `value`, the change is cancelled there, and the slider
  // follows `value` alone.
  const change = (next: number | number[], details: { cancel: () => void }) => {
    onValueChange?.({ value: next })
    if (value === undefined) return
    if (onValueChange === undefined) value = next
    details.cancel()
  }

  const thumbs = $derived.by(() => {
    const shape = value ?? defaultValue
    return Array.isArray(shape) ? shape.length : shape === undefined ? 2 : 1
  })
</script>

<UisdkPart
  part={Slider}
  slotName="slider"
  defaultValue={defaultValue ?? [min, max]}
  {value}
  {min}
  {max}
  thumbAlignment="edge"
  {...rest}
  onValueChange={change}
  sx={[slider.root, className as Sx]}
>
  <SliderControl sx={slider.control}>
    <UisdkPart part={SliderTrack} slotName="slider-track" sx={slider.track}>
      <UisdkPart
        part={SliderIndicator}
        slotName="slider-range"
        sx={slider.range}
      />
    </UisdkPart>
    {#each { length: thumbs }, index (index)}
      <UisdkPart
        part={SliderThumb}
        slotName="slider-thumb"
        {index}
        sx={slider.thumb}
      />
    {/each}
  </SliderControl>
</UisdkPart>
