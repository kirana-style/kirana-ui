import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { fontSize, fontWeight, lineHeight } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  div: css({
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
    fontWeight: fontWeight.semibold,
  }),
}

@Component({
  selector: "typography-large",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.div">Are you absolutely sure?</div>
    </div>
  `,
})
export default class TypographyLarge {
  protected readonly page = page
  protected readonly styles = styles
}
