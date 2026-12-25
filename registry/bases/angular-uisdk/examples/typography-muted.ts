import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { theme } from "../../../core/tokens"
import { fontSize, lineHeight } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  p: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
}

@Component({
  selector: "typography-muted",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <p [sx]="styles.p">Enter your email address.</p>
    </div>
  `,
})
export default class TypographyMuted {
  protected readonly page = page
  protected readonly styles = styles
}
