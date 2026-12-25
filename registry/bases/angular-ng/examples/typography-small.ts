import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { fontSize, fontWeight } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  small: css({
    fontSize: fontSize.sm,
    lineHeight: "1",
    fontWeight: fontWeight.medium,
  }),
}

@Component({
  selector: "typography-small",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <small [sx]="styles.small">Email address</small>
    </div>
  `,
})
export default class TypographySmall {
  protected readonly page = page
  protected readonly styles = styles
}
