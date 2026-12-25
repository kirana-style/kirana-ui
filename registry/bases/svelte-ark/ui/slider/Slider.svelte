<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import {
    SliderControl,
    SliderHiddenInput,
    SliderRange,
    SliderRoot,
    SliderThumb,
    SliderTrack,
  } from "@ark-ui/svelte"
  import { untrack } from "svelte"

  import { slider } from "../../../../styles/slider.styles"

  /**
   * A value is one number or several, as Base UI's: Ark's are always a list, so a single number
   * goes in as one and comes back out as one (`bind:value`, `onValueChange` with `{ value }`).
   * Given `value`, the thumbs are where its owner puts them: with `onValueChange`, a move shows
   * once the owner gives the value back, and without one it is written to `bind:value`.
   */
  let {
    defaultValue,
    value = $bindable(),
    onValueChange,
    min = 0,
    max = 100,
    class: className,
    ...rest
  }: {
    defaultValue?: number | number[] | undefined
    value?: number | number[] | undefined
    min?: number | undefined
    max?: number | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const list = (next: number | number[]) =>
    typeof next === "number" ? [next] : next
  let own = $state<number | number[]>(
    untrack(() => value ?? defaultValue ?? [min, max])
  )
  const current = $derived(value ?? own)
  const change = (values: number[]) => {
    const next = typeof current === "number" ? (values[0] ?? min) : values
    if (value === undefined) own = next
    // Undeclared, as on the other bases: a caller's handler may take the one shape its slider gives.
    ;(
      onValueChange as
        | ((details: { value: number | number[] }) => void)
        | undefined
    )?.({ value: next })
    if (value !== undefined && onValueChange === undefined) value = next
  }

  /**
   * The thumbs' size, which Ark's `contain` needs to keep them inside the track (Base UI's `edge`)
   * and which each style sets: measured from the first thumb, and again as it changes.
   */
  let root = $state<HTMLElement | null>(null)
  let thumbSize = $state<{ width: number; height: number }>()
  $effect(() => {
    const thumb = root?.querySelector('[data-slot="slider-thumb"]')
    if (!thumb) return
    const observer = new ResizeObserver(() => {
      const { width, height } = thumb.getBoundingClientRect()
      thumbSize = { width, height }
    })
    observer.observe(thumb)
    return () => observer.disconnect()
  })

  /** A thumb per value, or two over the whole range when none is given. */
  const thumbs = $derived(list(current).length)
</script>

<!-- `thumbAlignment="contain"`, Base UI's `edge`: the thumbs stay inside the track. Bound through
     `change`, so Ark UI shows the value this slider gives it, never one it wrote itself. -->
<SliderRoot
  bind:ref={root}
  data-slot="slider"
  {min}
  {max}
  thumbAlignment="contain"
  {thumbSize}
  {...rest}
  bind:value={() => list(current), change}
  sx={[slider.root, className as Sx]}
>
  <SliderControl sx={slider.control}>
    <SliderTrack data-slot="slider-track" sx={slider.track}>
      <SliderRange data-slot="slider-range" sx={slider.range} />
    </SliderTrack>
    {#each Array.from({ length: thumbs }, (_, index) => index) as index (index)}
      <SliderThumb {index} data-slot="slider-thumb" sx={slider.thumb}>
        <SliderHiddenInput />
      </SliderThumb>
    {/each}
  </SliderControl>
</SliderRoot>
