import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { theme } from "../../../core/tokens"
import { fontSize, lineHeight } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  p: css({
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
    color: theme.mutedForeground,
  }),
}

@Component({
  selector: "typography-lead",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <p [sx]="styles.p">
        A modal dialog that interrupts the user with important content and
        expects a response.
      </p>
    </div>
  `,
})
export default class TypographyLead {
  protected readonly page = page
  protected readonly styles = styles
}
