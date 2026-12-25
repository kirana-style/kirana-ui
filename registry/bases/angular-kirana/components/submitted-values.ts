/**
 * The values a form demo submitted, as the toast it raises shows them: Sonner's description is a
 * component here, given the values as its `value` input (the toast's `componentProps`), where
 * React's takes markup. It draws no box of its own (`display: contents`).
 */
import { Component, computed, input } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { space } from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"

const styles = {
  pre: css({
    // `bg-code text-code-foreground`: upstream's site's code surface.
    backgroundColor: alpha.muted50,
    color: `light-dark(${theme.foreground}, ${theme.mutedForeground})`,
    marginTop: space[2],
    width: "320px",
    overflowX: "auto",
    borderRadius: radius.md,
    padding: space[4],
  }),
}

@Component({
  selector: "kui-submitted-values",
  imports: [SxDirective],
  host: { style: "display: contents" },
  // prettier-ignore
  template: `<pre [sx]="styles.pre"><code>{{ json() }}</code></pre>`,
})
export class SubmittedValues {
  readonly value = input<unknown>()
  protected readonly json = computed(() =>
    JSON.stringify(this.value(), null, 2)
  )
  protected readonly styles = styles
}
