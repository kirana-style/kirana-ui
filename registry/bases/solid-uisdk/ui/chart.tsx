/**
 * The chart, its series colours and its tooltip, on TanStack Charts' Solid `Chart`, as React's on
 * its React one: the same definitions and config. The helpers that need no framework are
 * `lib/chart-helpers.ts`, re-exported here.
 */
import {
  For,
  Show,
  createContext,
  createSignal,
  onSettled,
  omit,
  useContext,
} from "solid-js"
import { Dynamic } from "@solidjs/web"
import { props as styleProps } from "@kirana-style/core"
import { Chart } from "../../../lib/solid2/charts"
import type { Component } from "solid-js"
import type { JSX } from "@solidjs/web"
import type { StyleHandle, Sx } from "@kirana-style/core"
import type {
  ChartPoint,
  ChartValue,
  DomChartDefinition,
} from "@tanstack/charts"
import { chart as styles } from "../../../styles/chart.styles"
import {
  categoryOf,
  measureWhenLaidOut,
  pointConfig,
  seriesColors,
  pointValue,
} from "../../../lib/chart-helpers"
import type { ChartTooltipRow } from "../../../lib/chart-helpers"
import { withDefaults } from "../../../lib/solid2/with-defaults"

export * from "../../../lib/chart-helpers"

type Theme = "light" | "dark"

export type ChartConfig = Record<
  string,
  {
    label?: string | undefined
    icon?: Component | undefined
  } & (
    | { color?: string | undefined; theme?: undefined }
    | { color?: undefined; theme: Record<Theme, string> }
  )
>

/** The chart's config, which its tooltip and legend read. */
const ChartContext = createContext<{ readonly config: ChartConfig } | null>(
  null
)
/** The focused points the tooltip body shows, set by `ChartContainer` for each focus. */
// `null` while no tooltip is open: Solid 2 throws on a context read with no provider and no
// default, and a tooltip's content is made once outside the body that provides it.
const PointsContext = createContext<{
  readonly points: readonly ChartPoint[]
} | null>(null)

function ChartContainer(props: {
  config: ChartConfig
  // `any`: a caller's definition is of its own data, which `unknown` would refuse.
  // oxlint-disable-next-line no-explicit-any
  definition: DomChartDefinition<any, any, any>
  aspectRatio?: number | undefined
  height?: number | undefined
  initialWidth?: number | undefined
  ariaLabel: string
  /** The tooltip's body: a `ChartTooltipContent`. */
  tooltip?: JSX.Element | undefined
  /** The legend under the chart: a `ChartLegendContent`. */
  legend?: JSX.Element | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ aspectRatio: 16 / 9 } as const, props)
  const rest = omit(
    local,
    "config",
    "definition",
    "aspectRatio",
    "height",
    "initialWidth",
    "ariaLabel",
    "tooltip",
    "legend",
    "class",
    "sx"
  )
  const context = {
    get config() {
      return local.config
    },
  }
  // With a legend and no height, the chart fills what the legend leaves of the box.
  const fill = () => !!local.legend && local.height === undefined
  // Drawn at `initialWidth` first; once mounted, and once the page's fonts have come, at the box's
  // width (the marks wait meanwhile: `data-entering`, `chart.container`).
  let box: HTMLDivElement | undefined
  const [width, setWidth] = createSignal<number>()
  // Measured once laid out: a chart mounted in a drawer still opening measures 0 at first.
  // Solid 2 takes a settled callback's cleanup as its return.
  onSettled(() =>
    box ? measureWhenLaidOut(box, (measured) => setWidth(measured)) : undefined
  )
  const own = () => styleProps(local.class, styles.container, local.sx)
  const plot = () => styleProps(styles.plot, fill() && styles.plotWithLegend)
  const initialWidth = () => {
    const value = width() ?? local.initialWidth
    return value === undefined ? {} : { initialWidth: value }
  }
  // Keyed by the width, as React's: the chart is drawn again at the box's.
  const chart = () => (
    <For each={[width()]}>
      {() => (
        <Chart
          definition={local.definition}
          ariaLabel={local.ariaLabel}
          {...(local.height === undefined ? {} : { height: local.height })}
          {...initialWidth()}
          {...(local.height === undefined && !fill()
            ? { aspectRatio: local.aspectRatio }
            : {})}
          class={plot().class}
          style={{
            ...plot().style,
            ...(fill() ? { height: "auto" } : {}),
          }}
          renderTooltipBody={
            local.tooltip
              ? // The context read live: the adapter renders the body once a tooltip and
                // changes its points under it as the pointer moves.
                (tip) => (
                  <PointsContext
                    value={{
                      get points() {
                        return tip.points
                      },
                    }}
                  >
                    {local.tooltip}
                  </PointsContext>
                )
              : undefined
          }
        />
      )}
    </For>
  )
  return (
    <ChartContext value={context}>
      <div
        ref={(node) => (box = node)}
        data-slot="chart"
        data-entering={width() === undefined ? "" : undefined}
        {...rest}
        class={own().class}
        style={{
          ...own().style,
          ...(seriesColors(local.config) as JSX.CSSProperties),
        }}
      >
        <Show when={local.legend} fallback={chart()}>
          <div sx={styles.withLegend}>
            {chart()}
            {local.legend}
          </div>
        </Show>
      </div>
    </ChartContext>
  )
}

function ChartLegendContent(props: {
  hideIcon?: boolean | undefined
  verticalAlign?: "top" | "bottom" | undefined
  /** The series to list, in order; by default every config entry with a colour. */
  keys?: readonly string[] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { hideIcon: false, verticalAlign: "bottom" } as const,
    props
  )
  const rest = omit(local, "hideIcon", "verticalAlign", "keys", "class", "sx")
  const chart = useContext(ChartContext)
  const config = () => chart?.config ?? {}
  const entries = () =>
    (local.keys ?? Object.keys(config())).filter(
      (key) => config()[key]?.color || config()[key]?.theme
    )
  return (
    <Show when={entries().length}>
      <div
        {...rest}
        {...styleProps(
          local.class,
          styles.legend,
          local.verticalAlign === "top"
            ? styles.legendTop
            : styles.legendBottom,
          local.sx
        )}
      >
        <For each={entries()}>
          {(key) => (
            <div sx={styles.legendItem}>
              <Show
                when={!local.hideIcon && config()[key]!.icon}
                fallback={
                  <div
                    sx={styles.legendSwatch}
                    style={{ "--color-bg": `var(--color-${key})` }}
                  />
                }
              >
                {(icon) => <Dynamic component={icon()} />}
              </Show>
              {config()[key]!.label}
            </div>
          )}
        </For>
      </div>
    </Show>
  )
}

function ChartTooltipContent(props: {
  hideLabel?: boolean | undefined
  hideIndicator?: boolean | undefined
  indicator?: "line" | "dot" | "dashed" | undefined
  /** The heading; by default the focused category, or its config label. */
  label?: string | undefined
  labelFormatter?:
    | ((label: string, points: readonly ChartPoint[]) => string)
    | undefined
  /**
   * A row's text, in place of its indicator, name and value, given the value, the series' key, the
   * point, its index and its datum; for markup, `row` takes the same.
   */
  formatter?:
    | ((
        value: ChartValue,
        name: string,
        point: ChartPoint,
        index: number,
        datum: unknown
      ) => string)
    | undefined
  /** One indicator colour for every row, instead of each series' own. */
  color?: string | undefined
  nameKey?: string | undefined
  labelKey?: string | undefined
  labelSx?: StyleHandle | undefined
  /** A row's markup, in place of its indicator, name and value; given what `formatter` is. */
  row?:
    | ((row: {
        value: ChartValue
        name: string
        point: ChartPoint
        index: number
        datum: unknown
      }) => JSX.Element)
    | undefined
  /**
   * The rows to show instead of the focused points: every series at the focused category, say,
   * for a chart that focuses one bar, the focused one marked `active`.
   */
  rows?:
    | ((points: readonly ChartPoint[]) => readonly ChartTooltipRow[])
    | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { indicator: "dot", hideLabel: false, hideIndicator: false } as const,
    props
  )
  const rest = omit(
    local,
    "indicator",
    "hideLabel",
    "hideIndicator",
    "label",
    "labelFormatter",
    "formatter",
    "color",
    "nameKey",
    "labelKey",
    "labelSx",
    "row",
    "rows",
    "class",
    "sx"
  )
  const chart = useContext(ChartContext)
  const points = useContext(PointsContext)
  const config = () => chart?.config ?? {}
  const focused = () => points?.points ?? []
  const heading = () => {
    const first = focused()[0]
    if (local.hideLabel || !first) return undefined
    return (
      local.label ??
      (local.labelKey
        ? config()[local.labelKey]?.label
        : (config()[String(categoryOf(first))]?.label ??
          String(categoryOf(first))))
    )
  }
  // One series with a line or dashed marker: its label beside the value, not above the tooltip.
  const nestLabel = () =>
    !local.rows && focused().length === 1 && local.indicator !== "dot"
  const own = () => local.rows?.(focused())
  const entries = () =>
    focused().map((point, index) => {
      const { name, item } = pointConfig(config(), point, local.nameKey)
      const datum = point.datum as { fill?: unknown } | null
      const indicatorColor =
        local.color ??
        (typeof datum?.fill === "string"
          ? datum.fill
          : item?.color || item?.theme
            ? `var(--color-${name})`
            : point.color)
      const value = pointValue(point)
      return {
        key: point.key,
        point,
        index,
        name,
        item,
        indicatorColor,
        value:
          typeof value === "number" ? value.toLocaleString() : String(value),
        raw: value,
      }
    })
  const headingText = () => {
    const text = heading()
    return text === undefined
      ? undefined
      : local.labelFormatter
        ? local.labelFormatter(text, focused())
        : text
  }
  return (
    <Show when={entries().length}>
      <div {...rest} {...styleProps(local.class, styles.tooltip, local.sx)}>
        <Show when={!nestLabel() && headingText() !== undefined}>
          <div sx={[styles.tooltipLabel, local.labelSx]}>{headingText()}</div>
        </Show>
        <Show when={own()}>
          <div sx={styles.tooltipRows}>
            <For each={own() ?? []}>
              {(entry) => {
                const rowColor = () =>
                  local.color ?? `var(--color-${entry.name})`
                return (
                  <div sx={[styles.tooltipRow, styles.tooltipRowDot]}>
                    <Show when={!local.hideIndicator}>
                      <div
                        sx={[styles.indicator, styles.indicatorDot]}
                        style={{
                          "--color-bg": rowColor(),
                          "--color-border": rowColor(),
                        }}
                      />
                    </Show>
                    <div sx={[styles.tooltipBody, styles.tooltipBodyFlat]}>
                      <span
                        sx={[
                          styles.tooltipName,
                          entry.active && styles.tooltipActive,
                        ]}
                      >
                        {config()[entry.name]?.label ?? entry.name}
                      </span>
                      <span sx={styles.tooltipValue}>{entry.value}</span>
                    </div>
                  </div>
                )
              }}
            </For>
          </div>
        </Show>
        <Show when={!own()}>
          <div sx={styles.tooltipRows}>
            <For each={entries()}>
              {(entry) => (
                <div
                  sx={[
                    styles.tooltipRow,
                    local.indicator === "dot" && styles.tooltipRowDot,
                  ]}
                >
                  {local.row ? (
                    local.row({
                      value: entry.raw,
                      name: entry.name,
                      point: entry.point,
                      index: entry.index,
                      datum: entry.point.datum,
                    })
                  ) : local.formatter ? (
                    local.formatter(
                      entry.raw,
                      entry.name,
                      entry.point,
                      entry.index,
                      entry.point.datum
                    )
                  ) : (
                    <>
                      <Show
                        when={entry.item?.icon}
                        fallback={
                          <Show when={!local.hideIndicator}>
                            <div
                              sx={[
                                styles.indicator,
                                local.indicator === "dot" &&
                                  styles.indicatorDot,
                                local.indicator === "line" &&
                                  styles.indicatorLine,
                                local.indicator === "dashed" &&
                                  styles.indicatorDashed,
                                nestLabel() &&
                                  local.indicator === "dashed" &&
                                  styles.indicatorNested,
                              ]}
                              style={{
                                "--color-bg": entry.indicatorColor,
                                "--color-border": entry.indicatorColor,
                              }}
                            />
                          </Show>
                        }
                      >
                        {(icon) => <Dynamic component={icon()} />}
                      </Show>
                      <div
                        sx={[
                          styles.tooltipBody,
                          nestLabel()
                            ? styles.tooltipBodyNested
                            : styles.tooltipBodyFlat,
                        ]}
                      >
                        <div sx={styles.tooltipNames}>
                          <Show
                            when={nestLabel() && headingText() !== undefined}
                          >
                            <div sx={[styles.tooltipLabel, local.labelSx]}>
                              {headingText()}
                            </div>
                          </Show>
                          <span sx={styles.tooltipName}>
                            {entry.item?.label ?? entry.name}
                          </span>
                        </div>
                        <span sx={styles.tooltipValue}>{entry.value}</span>
                      </div>
                    </>
                  )}
                </div>
              )}
            </For>
          </div>
        </Show>
      </div>
    </Show>
  )
}

export { ChartContainer, ChartLegendContent, ChartTooltipContent }
