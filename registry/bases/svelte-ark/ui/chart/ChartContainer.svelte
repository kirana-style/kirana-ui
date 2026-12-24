<script lang="ts">
  /**
   * The chart, its series colours and its tooltip, in a `16 / 9` box as upstream's `aspect-video`,
   * on TanStack Charts' Svelte `Chart`. Size it as TanStack Charts does: `initialWidth` with
   * `aspectRatio` (by default the box's) or `height`. The tooltip body is the `tooltip` snippet (a
   * `ChartTooltipContent`), the legend under the chart the `legend` snippet.
   */
  import type { DomChartDefinition } from "@tanstack/charts"
  import { Chart } from "@tanstack/charts/svelte"
  import { props as styleProps } from "@kirana-style/core"
  import { onMount, setContext } from "svelte"
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import { chart as styles } from "../../../../styles/chart.styles"
  import { CHART, measureWhenLaidOut, seriesColors } from "./chart"
  import type { ChartConfig, ChartContext } from "./chart"
  import ChartPoints from "./ChartPoints.svelte"

  let {
    config,
    definition,
    aspectRatio = 16 / 9,
    height,
    initialWidth,
    ariaLabel,
    tooltip,
    legend,
    class: className,
    ...rest
  }: {
    config: ChartConfig
    // `any`: a caller's definition is of its own data, which `unknown` would refuse.
    // oxlint-disable-next-line no-explicit-any
    definition: DomChartDefinition<any, any, any>
    aspectRatio?: number | undefined
    height?: number | undefined
    initialWidth?: number | undefined
    ariaLabel: string
    /** The tooltip's body: a `ChartTooltipContent`. */
    tooltip?: Snippet | undefined
    /** The legend under the chart: a `ChartLegendContent`. */
    legend?: Snippet | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  setContext<ChartContext>(CHART, {
    get config() {
      return config
    },
  })

  /** A style object as the attribute Svelte's `Chart` takes. */
  const css = (style: Record<string, string> | undefined) =>
    Object.entries(style ?? {})
      .map(([key, value]) => `${key}: ${value}`)
      .join("; ")

  // With a legend and no height, the chart fills what the legend leaves of the box.
  const fill = $derived(!!legend && height === undefined)
  // Drawn at `initialWidth` first; once mounted, and once the page's fonts have come, at the box's
  // width (the marks wait meanwhile: `data-entering`, `chart.container`).
  let box = $state<HTMLDivElement>()
  let width = $state<number>()
  const startWidth = $derived(width ?? initialWidth)
  // Measured once laid out: a chart mounted in a drawer still opening measures 0 at first.
  onMount(() =>
    box
      ? measureWhenLaidOut(box, (measured) => {
          width = measured
        })
      : undefined
  )
  const plot = $derived(styleProps(styles.plot, fill && styles.plotWithLegend))
  const colors = $derived(css(seriesColors(config) as Record<string, string>))
</script>

{#snippet body({ points }: { points: readonly import("@tanstack/charts").ChartPoint[] })}
  <ChartPoints {points}>{@render tooltip?.()}</ChartPoints>
{/snippet}

<div
  bind:this={box}
  data-slot="chart"
  data-entering={width === undefined ? "" : undefined}
  {...rest}
  class={className} sx={styles.container}
  style={colors}
>
  {#if legend}
    <div sx={styles.withLegend}>
      {#key width}
        <Chart
          {definition}
          {ariaLabel}
          {...(height === undefined ? {} : { height })}
          {...(startWidth === undefined ? {} : { initialWidth: startWidth })}
          {...(height === undefined && !fill ? { aspectRatio } : {})}
          {...(plot.className === undefined ? {} : { class: plot.className })}
          style={fill ? `${css(plot.style)}; height: auto` : css(plot.style)}
          {...(tooltip ? { tooltipBody: body } : {})}
        />
      {/key}
      {@render legend()}
    </div>
  {:else}
    {#key width}
      <Chart
        {definition}
        {ariaLabel}
        {...(height === undefined ? {} : { height })}
        {...(startWidth === undefined ? {} : { initialWidth: startWidth })}
        {...(height === undefined ? { aspectRatio } : {})}
        {...(plot.className === undefined ? {} : { class: plot.className })}
        style={css(plot.style)}
        {...(tooltip ? { tooltipBody: body } : {})}
      />
    {/key}
  {/if}
</div>
