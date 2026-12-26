<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import { Carousel as CarouselPrimitive } from "@kirana-ui/svelte/carousel"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import type { button } from "../../../../styles/button.styles"
  import { carousel } from "../../../../styles/carousel.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"
  import { useCarousel } from "./context"

  let {
    variant = "outline",
    size = "icon-sm",
    label,
    class: className,
    ...rest
  }: {
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    /** The button's name, which a screen reader announces: "Next slide". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  const context = useCarousel()
  const labels = useLabels("carousel")
</script>

<CarouselPrimitive.Next {...rest}>
  {#snippet child({ props })}
    <Button
      {...props}
      data-slot="carousel-next"
      {variant}
      {size}
      sx={[
        context.orientation === "horizontal"
          ? carousel.next
          : carousel.nextVertical,
        className as Sx,
      ]}
    >
      <IconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        sx={carousel.flip}
      />
      <span sx={visuallyHidden}>{label ?? labels().next}</span>
    </Button>
  {/snippet}
</CarouselPrimitive.Next>
