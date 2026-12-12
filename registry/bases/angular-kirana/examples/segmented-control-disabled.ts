import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import { SegmentedControl, SegmentedControlItem } from "../ui/segmented-control"

const styles = {
  column: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space[4],
  }),
}

@Component({
  selector: "segmented-control-disabled",
  imports: [SegmentedControl, SegmentedControlItem, SxDirective],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.column">
        <div kuiSegmentedControl aria-label="Plan" defaultValue="monthly">
          <span kuiSegmentedControlItem value="monthly">Monthly</span>
          <span kuiSegmentedControlItem value="yearly">Yearly</span>
          <span kuiSegmentedControlItem value="lifetime" [disabled]="true">
            Lifetime
          </span>
        </div>
        <div
          kuiSegmentedControl
          aria-label="Status"
          defaultValue="open"
          [disabled]="true"
        >
          <span kuiSegmentedControlItem value="open">Open</span>
          <span kuiSegmentedControlItem value="closed">Closed</span>
          <span kuiSegmentedControlItem value="all">All</span>
        </div>
      </div>
    </div>
  `,
})
export default class SegmentedControlDisabled {
  protected readonly styles = styles
  protected readonly page = page
}
