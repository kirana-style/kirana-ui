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
  h1: css({
    scrollMarginBlock: space[20],
    scrollMarginInline: space[20],
    textAlign: "center",
    fontSize: fontSize["4xl"],
    lineHeight: lineHeight["4xl"],
    fontWeight: fontWeight.extrabold,
    letterSpacing: letterSpacing.tight,
    textWrap: "balance",
  }),
}

@Component({
  selector: "typography-h1",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <h1 [sx]="styles.h1">Taxing Laughter: The Joke Tax Chronicles</h1>
    </div>
  `,
})
export default class TypographyH1 {
  protected readonly page = page
  protected readonly styles = styles
}
