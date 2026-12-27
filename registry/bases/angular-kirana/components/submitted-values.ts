/**
 * The values a form demo submitted, as the toast it raises shows them: Sonner's description is a
 * component here, where React's takes markup. `ngx-sonner` gives a description component no
 * inputs, so it reads the values from its own toast, the `value` in the toast's `inputs`
 * (`toast("…", { description: SubmittedValues, inputs: { value } })`), which `ToastRef` names.
 * It draws no box of its own (`display: contents`).
 */
import { Component, inject } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { ToastRef, toast } from "ngx-sonner"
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
  template: `<pre [sx]="styles.pre"><code>{{ json }}</code></pre>`,
})
export class SubmittedValues {
  private readonly id = inject(ToastRef).id
  // Read once: the toast leaves `getToasts()` as it starts to close, while it is still drawn.
  protected readonly json = JSON.stringify(
    toast.getToasts().find(({ id }) => id === this.id)?.inputs?.["value"],
    null,
    2
  )
  protected readonly styles = styles
}
