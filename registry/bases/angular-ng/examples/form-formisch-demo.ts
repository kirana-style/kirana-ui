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
import { Input } from "../ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "../ui/input-group"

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
  bugReportFormCard: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
  bugReportFormInputGroupTextarea: css({
    minHeight: { "*": null, base: space[24] },
    resize: { "*": null, base: "none" },
  }),
  bugReportFormInputGroupText: css({
    fontVariantNumeric: { "*": null, base: "tabular-nums" },
  }),
}

const FormSchema = v.object({
  title: v.pipe(
    v.string(),
    v.minLength(5, "Bug title must be at least 5 characters."),
    v.maxLength(32, "Bug title must be at most 32 characters.")
  ),
  description: v.pipe(
    v.string(),
    v.minLength(20, "Description must be at least 20 characters."),
    v.maxLength(100, "Description must be at most 100 characters.")
  ),
})

@Component({
  selector: "form-formisch-demo",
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
    Input,
    InputGroup,
    InputGroupAddon,
    InputGroupText,
    InputGroupTextarea,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.bugReportFormCard">
        <div kuiCardHeader>
          <div kuiCardTitle>Bug Report</div>
          <div kuiCardDescription>
            Help us improve by reporting bugs you encounter.
          </div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-demo"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['title'] of form; let field">
                <div
                  kuiField
                  [attr.data-invalid]="field.errors() ? 'true' : null"
                >
                  <label kuiFieldLabel for="form-formisch-demo-title">
                    Bug Title
                  </label>
                  <input
                    kuiInput
                    [formischControl]="field"
                    id="form-formisch-demo-title"
                    placeholder="Login button not working on mobile"
                    autocomplete="off"
                  />
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </div>
              </ng-container>
              <ng-container *formischField="['description'] of form; let field">
                <div
                  kuiField
                  [attr.data-invalid]="field.errors() ? 'true' : null"
                >
                  <label kuiFieldLabel for="form-formisch-demo-description">
                    Description
                  </label>
                  <div kuiInputGroup>
                    <textarea
                      kuiInputGroupTextarea
                      [formischControl]="field"
                      id="form-formisch-demo-description"
                      placeholder="I'm having an issue with the login button on mobile."
                      [attr.rows]="6"
                      [sx]="styles.bugReportFormInputGroupTextarea"
                    ></textarea>
                    <div kuiInputGroupAddon align="block-end">
                      <span
                        kuiInputGroupText
                        [sx]="styles.bugReportFormInputGroupText"
                        >{{ (field.input() ?? "").length }}/100 characters</span
                      >
                    </div>
                  </div>
                  <p kuiFieldDescription>
                    Include steps to reproduce, expected behavior, and what
                    actually happened.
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
            <button kuiButton type="submit" form="form-formisch-demo">
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischDemo {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      title: "",
      description: "",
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
