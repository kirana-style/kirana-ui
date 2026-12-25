import { Component } from "@angular/core"
import {
  FormischControl,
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

const FormSchema = v.object({
  about: v.pipe(
    v.string(),
    v.minLength(10, "Please provide at least 10 characters."),
    v.maxLength(200, "Please keep it under 200 characters.")
  ),
})

@Component({
  selector: "form-formisch-textarea",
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
    FormischControl,
    FormischField,
    FormischForm,
    SxDirective,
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
          <form
            id="form-formisch-textarea"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['about'] of form; let field">
                <div
                  kuiField
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <label kuiFieldLabel for="form-formisch-textarea-about"
                    >More about you</label
                  >
                  <textarea
                    kuiTextarea
                    [formischControl]="field"
                    id="form-formisch-textarea-about"
                    placeholder="I'm a software engineer..."
                    [sx]="styles.textarea"
                  ></textarea>
                  <p kuiFieldDescription>
                    Tell us more about yourself. This will be used to help us
                    personalize your experience.
                  </p>
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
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
            <button kuiButton type="submit" form="form-formisch-textarea">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischTextarea {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      about: "",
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
