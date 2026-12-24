/**
 * Vue's chart config and the keys its parts read; the helpers that need no framework are
 * `lib/chart-helpers.ts`, re-exported here.
 */
import type { ChartPoint } from "@tanstack/charts"
import type { Component, InjectionKey, Ref } from "vue"

export * from "../../../../lib/chart-helpers"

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
export const CHART: InjectionKey<{ config: ChartConfig }> = Symbol("chart")
/** The focused points the tooltip body shows, set by `ChartContainer` for each focus. */
export const POINTS: InjectionKey<Ref<readonly ChartPoint[]>> =
  Symbol("chart-points")
