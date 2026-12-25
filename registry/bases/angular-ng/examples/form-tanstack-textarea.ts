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
import { Textarea } from "../ui/textarea"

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
  textarea: css({
    minHeight: "120px",
  }),
}

const formSchema = z.object({
  about: z
    .string()
    .min(10, "Please provide at least 10 characters.")
    .max(200, "Please keep it under 200 characters."),
})

@Component({
  selector: "form-tanstack-textarea",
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
    SxDirective,
    TanStackField,
    Textarea,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Personalization</div>
          <div kuiCardDescription>
            Customize your experience by telling us more about yourself.
          </div>
        </div>
        <div kuiCardContent>
          <form id="form-tanstack-textarea" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="about"
                #aboutField="field"
              >
                <div
                  kuiField
                  [attr.data-invalid]="
                    isInvalid(aboutField.api) ? 'true' : null
                  "
                >
                  <label kuiFieldLabel for="form-tanstack-textarea-about"
                    >More about you</label
                  >
                  <textarea
                    kuiTextarea
                    id="form-tanstack-textarea-about"
                    [name]="aboutField.api.name"
                    [value]="aboutField.api.state.value"
                    (blur)="aboutField.api.handleBlur()"
                    (input)="
                      aboutField.api.handleChange($any($event.target).value)
                    "
                    [attr.aria-invalid]="
                      isInvalid(aboutField.api) ? 'true' : null
                    "
                    placeholder="I'm a software engineer..."
                    [sx]="styles.textarea"
                  ></textarea>
                  <p kuiFieldDescription>
                    Tell us more about yourself. This will be used to help us
                    personalize your experience.
                  </p>
                  @if (isInvalid(aboutField.api)) {
                    <div
                      kuiFieldError
                      [errors]="aboutField.api.state.meta.errors"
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
            <button kuiButton type="submit" form="form-tanstack-textarea">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackTextarea {
  protected readonly form = injectForm({
    defaultValues: {
      about: "",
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
