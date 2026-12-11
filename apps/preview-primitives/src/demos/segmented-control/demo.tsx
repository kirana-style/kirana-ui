import { SegmentedControl } from "@kirana-ui/react/segmented-control"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"root" | "indicator" | "item">
}) {
  return (
    <SegmentedControl.Root aria-label="View" defaultValue="list" {...s.root}>
      <SegmentedControl.Indicator {...s.indicator} />
      <SegmentedControl.Item value="list" {...s.item}>
        List
      </SegmentedControl.Item>
      <SegmentedControl.Item value="board" {...s.item}>
        Board
      </SegmentedControl.Item>
      <SegmentedControl.Item value="calendar" {...s.item}>
        Calendar
      </SegmentedControl.Item>
    </SegmentedControl.Root>
  )
}
