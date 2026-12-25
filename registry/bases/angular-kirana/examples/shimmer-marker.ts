import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { Marker, MarkerContent, MarkerIcon } from "../ui/marker"
import { Spinner } from "../ui/spinner"
import { containerSize, space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import { shimmer } from "../../../styles/shimmer.styles"

const styles = {
  // `flex w-full max-w-sm flex-col gap-4`
  stack: css({
    display: "flex",
    width: "100%",
    maxWidth: containerSize.sm,
    flexDirection: "column",
    gap: space[4],
  }),
}

@Component({
  selector: "shimmer-marker",
  imports: [Marker, MarkerContent, MarkerIcon, Spinner, SxDirective],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.stack">
        <div kuiMarker role="status">
          <span kuiMarkerIcon>
            <svg kuiSpinner></svg>
          </span>
          <span kuiMarkerContent [sx]="shimmer">Thinking...</span>
        </div>
        <div kuiMarker variant="separator" role="status">
          <span kuiMarkerContent [sx]="shimmer">Reading 4 files</span>
        </div>
      </div>
    </div>
  `,
})
export default class ShimmerMarker {
  protected readonly page = page
  protected readonly styles = styles
  protected readonly shimmer = shimmer
}
