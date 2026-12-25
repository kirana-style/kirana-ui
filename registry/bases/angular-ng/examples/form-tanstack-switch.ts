import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, props as styleProps, select } from "@kirana-style/core"
import { TanStackField, injectForm } from "@tanstack/angular-form"
import { toast } from "ngx-sonner"
import * as z from "zod"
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

const formSchema = z.object({
  twoFactor: z.boolean().refine((val) => val === true, {
    message: "It is highly recommended to enable two-factor authentication.",
  }),
})

@Component({
  selector: "form-tanstack-switch",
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
    Switch,
    SxDirective,
    TanStackField,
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
          <form id="form-tanstack-switch" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="twoFactor"
                #twoFactorField="field"
              >
                <div
                  kuiField
                  orientation="horizontal"
                  [attr.data-invalid]="
                    isInvalid(twoFactorField.api) ? 'true' : null
                  "
                >
                  <div kuiFieldContent>
                    <label kuiFieldLabel for="form-tanstack-switch-twoFactor">
                      Multi-factor authentication
                    </label>
                    <p kuiFieldDescription>
                      Enable multi-factor authentication to secure your account.
                    </p>
                    @if (isInvalid(twoFactorField.api)) {
                      <div
                        kuiFieldError
                        [errors]="twoFactorField.api.state.meta.errors"
                      ></div>
                    }
                  </div>
                  <span
                    kuiSwitch
                    id="form-tanstack-switch-twoFactor"
                    [checked]="twoFactorField.api.state.value"
                    (checkedChange)="twoFactorField.api.handleChange($event)"
                    [aria-invalid]="
                      isInvalid(twoFactorField.api) ? true : undefined
                    "
                  ></span>
                </div>
              </ng-container>
            </div>
          </form>
        </div>
        <div kuiCardFooter>
          <div kuiField orientation="horizontal">
            <button kuiButton variant="outline" (click)="form.reset()">
              Reset
            </button>
            <button kuiButton type="submit" form="form-tanstack-switch">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackSwitch {
  protected readonly form = injectForm({
    defaultValues: {
      twoFactor: false,
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      toast("You submitted the following values:", {
        description: SubmittedValues,
        componentProps: { value },
        position: "bottom-right",
        classes: { toast: styleProps(styles.toast).className ?? "" },
      })
    },
  })
  protected readonly styles = styles
  protected readonly page = page

  /** A field is shown invalid once it has been touched and its value fails the schema. */
  protected isInvalid(field: {
    state: { meta: { isTouched: boolean; isValid: boolean } }
  }) {
    return field.state.meta.isTouched && !field.state.meta.isValid
  }

  protected submit(event: SubmitEvent) {
    event.preventDefault()
    void this.form.handleSubmit()
  }
}
