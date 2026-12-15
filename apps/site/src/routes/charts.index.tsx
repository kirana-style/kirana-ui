import { createFileRoute } from "@tanstack/react-router"

import { ChartGrid } from "@/components/charts/chart-grid"
import { LISTED_TYPES } from "@/components/charts/charts-nav"
import { CHARTS } from "@workspace/registry/charts"
import { DESCRIPTIONS, pageHead } from "@/lib/page-head"

/** `/charts`: the first type's charts, as upstream's charts open on its area charts. */
export const Route = createFileRoute("/charts/")({
  head: () =>
    pageHead({
      title: "Charts · Kirana UI",
      description: DESCRIPTIONS.charts,
      path: "/charts",
      card: "charts",
    }),
  component: First,
})

function First() {
  const type = LISTED_TYPES[0]
  return (
    <ChartGrid charts={CHARTS.filter((chart) => chart.type === type?.slug)} />
  )
}
