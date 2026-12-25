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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { Input } from "../ui/input"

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
  username: z
    .string()
    .min(3, "Username must be at least 3 characters.")
    .max(10, "Username must be at most 10 characters.")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores."
    ),
})

@Component({
  selector: "form-tanstack-input",
  imports: [
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    Input,
    SxDirective,
    TanStackField,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Profile Settings</div>
          <div kuiCardDescription>Update your profile information below.</div>
        </div>
        <div kuiCardContent>
          <form id="form-tanstack-input" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="username"
                #usernameField="field"
              >
                <div
                  kuiField
                  [attr.data-invalid]="
                    isInvalid(usernameField.api) ? 'true' : null
                  "
                >
                  <label kuiFieldLabel for="form-tanstack-input-username"
                    >Username</label
                  >
                  <input
                    kuiInput
                    id="form-tanstack-input-username"
                    [name]="usernameField.api.name"
                    [value]="usernameField.api.state.value"
                    (blur)="usernameField.api.handleBlur()"
                    (input)="
                      usernameField.api.handleChange($any($event.target).value)
                    "
                    [attr.aria-invalid]="
                      isInvalid(usernameField.api) ? 'true' : null
                    "
                    placeholder="kirana"
                    autocomplete="username"
                  />
                  <p kuiFieldDescription>
                    This is your public display name. Must be between 3 and 10
                    characters. Must only contain letters, numbers, and
                    underscores.
                  </p>
                  @if (isInvalid(usernameField.api)) {
                    <div
                      kuiFieldError
                      [errors]="usernameField.api.state.meta.errors"
                    ></div>
                  }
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
            <button kuiButton type="submit" form="form-tanstack-input">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackInput {
  protected readonly form = injectForm({
    defaultValues: {
      username: "",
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
