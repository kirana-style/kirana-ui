import { Component } from "@angular/core"
import {
  FormischField,
  FormischForm,
  injectForm,
  reset,
} from "@formisch/angular"
import { SxDirective } from "@kirana-style/angular"
import { css, props as styleProps, select } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import * as v from "valibot"
import { breakpoint, containerSize, space } from "../../../core/scales"
import { radius } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
import { SubmittedValues } from "../components/submitted-values"
import { Button } from "../ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { Switch } from "../ui/switch"

const styles = {
  // The toast upstream's demos raise: `rounded-[calc(var(--radius)+4px)]`, its content
  // `flex flex-col gap-2` (Sonner's Angular port takes no class for the content, so the toast's
  // own reaches it).
  toast: css({
    "--border-radius": `calc(${radius.lg} + 4px)`,
    [select.child("[data-content]")]: {
      display: "flex",
      flexDirection: "column",
      gap: space[2],
    },
  }),
  card: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
}

const FormSchema = v.object({
  twoFactor: v.pipe(
    v.boolean(),
    v.check(
      (value) => value === true,
      "It is highly recommended to enable two-factor authentication."
    )
  ),
})

@Component({
  selector: "form-formisch-switch",
  imports: [
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FormischField,
    FormischForm,
    Switch,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Security Settings</div>
          <div kuiCardDescription>
            Manage your account security preferences.
          </div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-switch"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['twoFactor'] of form; let field">
                <div
                  kuiField
                  orientation="horizontal"
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <div kuiFieldContent>
                    <label kuiFieldLabel for="form-formisch-switch-twoFactor">
                      Multi-factor authentication
                    </label>
                    <p kuiFieldDescription>
                      Enable multi-factor authentication to secure your account.
                    </p>
                    @if (field.errors(); as errors) {
                      <div kuiFieldError [errors]="messages(errors)"></div>
                    }
                  </div>
                  <span
                    kuiSwitch
                    id="form-formisch-switch-twoFactor"
                    [checked]="field.input()"
                    (checkedChange)="field.setInput($event)"
                    [aria-invalid]="field.errors() !== null ? true : undefined"
                  ></span>
                </div>
              </ng-container>
            </div>
          </form>
        </div>
        <div kuiCardFooter>
          <div kuiField orientation="horizontal">
            <button kuiButton variant="outline" (click)="reset(form)">
              Reset
            </button>
            <button kuiButton type="submit" form="form-formisch-switch">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischSwitch {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      twoFactor: false,
    },
  })
  protected readonly styles = styles
  protected readonly page = page
  protected readonly reset = reset

  protected readonly handleSubmit = (
    output: v.InferOutput<typeof FormSchema>
  ) => {
    toast("You submitted the following values:", {
      description: SubmittedValues,
      componentProps: { value: output },
      position: "bottom-right",
      classes: { toast: styleProps(styles.toast).className ?? "" },
    })
  }

  /** Formisch's messages as `FieldError` takes them. */
  protected messages(errors: readonly string[]) {
    return errors.map((message) => ({ message }))
  }
}
