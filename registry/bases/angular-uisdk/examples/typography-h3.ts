import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import {
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  space,
} from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  h3: css({
    scrollMarginBlock: space[20],
    scrollMarginInline: space[20],
    fontSize: fontSize["2xl"],
    lineHeight: lineHeight["2xl"],
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tight,
  }),
}

@Component({
  selector: "typography-h3",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <h3 [sx]="styles.h3">The Joke Tax</h3>
    </div>
  `,
})
export default class TypographyH3 {
  protected readonly page = page
  protected readonly styles = styles
}
