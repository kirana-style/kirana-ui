import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  p: css({
    lineHeight: "1.75rem",
    marginTop: { ":not(:first-child)": space[6] },
  }),
}

@Component({
  selector: "typography-p",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <p [sx]="styles.p">
        The king, seeing how much happier his subjects were, realized the error
        of his ways and repealed the joke tax.
      </p>
    </div>
  `,
})
export default class TypographyP {
  protected readonly page = page
  protected readonly styles = styles
}
