import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { Button } from "../ui/button"
import { fontSize, lineHeight, space } from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { shimmerCtx } from "../../../core/context"
import { page } from "../../../styles/page.styles"
import { shimmer, shimmerOnce } from "../../../styles/shimmer.styles"

const styles = {
  stack: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space[4],
  }),
  // `text-sm text-muted-foreground shimmer-duration-1100`
  text: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
    [shimmerCtx.duration]: "1100ms",
  }),
}

@Component({
  selector: "shimmer-once",
  imports: [Button, SxDirective],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.stack">
        <!-- A replay draws a new paragraph, as a key does in React. -->
        @for (replayed of [key()]; track replayed) {
          <p [sx]="[shimmer, styles.text, shimmerOnce]">
            Generating response&hellip;
          </p>
        }
        <button kuiButton variant="outline" size="sm" (click)="replay()">
          Replay
        </button>
      </div>
    </div>
  `,
})
export default class ShimmerOnce {
  protected readonly key = signal(0)
  protected readonly page = page
  protected readonly styles = styles
  protected readonly shimmer = shimmer
  protected readonly shimmerOnce = shimmerOnce

  protected replay() {
    this.key.update((value) => value + 1)
  }
}
