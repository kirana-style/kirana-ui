<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Slider } from "@kirana-ui/svelte/slider"
  import { untrack } from "svelte"

  import { slider } from "../../../../styles/slider.styles"

  /**
   * A value is one number or several, as Base UI's (and Svelte's Ark UI part's `bind:value` and
   * `onValueChange` with `{ value }`): a list draws a thumb per value, and one number one thumb.
   * Given `value`, the thumbs are where its owner puts them: with `onValueChange`, a move shows once
   * the owner gives the value back, and without one it is written to `bind:value`.
   */
  let {
    defaultValue,
    value = $bindable(),
    onValueChange,
    min = 0,
    max = 100,
    orientation = "horizontal",
    disabled,
    class: className,
    ...rest
  }: {
    defaultValue?: number | number[] | undefined
    value?: number | number[] | undefined
    min?: number | undefined
    max?: number | undefined
    orientation?: "horizontal" | "vertical" | undefined
    disabled?: boolean | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state<number | number[]>(
    untrack(() => value ?? defaultValue ?? [min, max])
  )
  const current = $derived(value ?? own)
  const change = (next: number | number[]) => {
    if (value === undefined) own = next
    // Undeclared, as on Ark UI: a caller's handler may take the one shape its slider gives.
    ;(
      onValueChange as
        | ((details: { value: number | number[] }) => void)
        | undefined
    )?.({ value: next })
    if (value !== undefined && onValueChange === undefined) value = next
  }
  // A thumb per value of a list, and one for one number. Given neither, the slider holds
  // `[min, max]`, two.
  const thumbs = $derived(Array.isArray(current) ? current.length : 1)
</script>

<!-- Bound through `change`, so the root shows the value this slider gives it, never one it wrote
     itself. -->
<Slider.Root
  data-slot="slider"
  bind:value={() => current, change}
  {min}
  {max}
  {orientation}
  {disabled}
  thumbAlignment="edge"
  {...rest}
  sx={[slider.root, className as Sx]}
>
  <Slider.Control sx={slider.control}>
    <Slider.Track data-slot="slider-track" sx={slider.track}>
      <Slider.Indicator data-slot="slider-range" sx={slider.range} />
    </Slider.Track>
    {#each { length: thumbs } as _, index (index)}
      <Slider.Thumb data-slot="slider-thumb" sx={slider.thumb} />
    {/each}
  </Slider.Control>
</Slider.Root>
