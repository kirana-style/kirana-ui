<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { ComponentProps, Snippet } from "svelte"
  import type { ChangeDetails } from "@kirana-ui/svelte"
  import { Rating } from "@kirana-ui/svelte/rating"
  import { untrack } from "svelte"

  import { rating } from "../../../../styles/rating.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import RatingItem from "./RatingItem.svelte"
  import RatingItems from "./RatingItems.svelte"

  type RatingVariants = NonNullable<Parameters<typeof rating>[0]>

  /**
   * A score from a row of stars, drawn from `count`; `children` replaces the stars. `value` (or
   * `bind:value`), `defaultValue`, read once, and `onValueChange(value, details)`. Each star is
   * named from the labels provider, "3 of 5", and the words `labels` gives win over the provider's.
   */
  let {
    size = "default",
    value = $bindable(),
    defaultValue = 0,
    onValueChange,
    labels,
    class: className,
    children,
    ...rest
  }: {
    size?: RatingVariants["size"] | undefined
    value?: number | undefined
    defaultValue?: number | undefined
    onValueChange?:
      | ((value: number, details: ChangeDetails) => void)
      | undefined
    labels?: ComponentProps<typeof Rating.Root>["labels"]
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const words = useLabels("rating")

  let own = $state(untrack(() => defaultValue))
  const get = () => value ?? own
  const set = (next: number) => {
    own = next
    value = next
  }
</script>

<Rating.Root
  data-slot="rating"
  data-size={size}
  bind:value={get, set}
  {onValueChange}
  labels={{ item: words().item, ...labels }}
  {...rest}
  sx={[rating({ size }), className as Sx]}
>
  {#if children}
    {@render children()}
  {:else}
    <RatingItems>
      {#snippet children(place: number)}
        <RatingItem {place} />
      {/snippet}
    </RatingItems>
  {/if}
</Rating.Root>
