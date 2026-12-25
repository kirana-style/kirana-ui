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
    minHeight: space[24],
    resize: "none",
  }),
  bugReportFormInputGroupText: css({
    fontVariantNumeric: { "*": null, base: "tabular-nums" },
  }),
}

const formSchema = z.object({
  title: z
    .string()
    .min(5, "Bug title must be at least 5 characters.")
    .max(32, "Bug title must be at most 32 characters."),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters.")
    .max(100, "Description must be at most 100 characters."),
})

@Component({
  selector: "form-tanstack-demo",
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
    InputGroup,
    InputGroupAddon,
    InputGroupText,
    InputGroupTextarea,
    SxDirective,
    TanStackField,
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
          <form id="bug-report-form" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container [tanstackField]="form" name="title" #title="field">
                <div
                  kuiField
                  [attr.data-invalid]="isInvalid(title.api) ? 'true' : null"
                >
                  <label kuiFieldLabel [attr.for]="title.api.name">
                    Bug Title
                  </label>
                  <input
                    kuiInput
                    [id]="title.api.name"
                    [name]="title.api.name"
                    [value]="title.api.state.value"
                    (blur)="title.api.handleBlur()"
                    (input)="title.api.handleChange($any($event.target).value)"
                    [attr.aria-invalid]="isInvalid(title.api) ? 'true' : null"
                    placeholder="Login button not working on mobile"
                    autocomplete="off"
                  />
                  @if (isInvalid(title.api)) {
                    <div
                      kuiFieldError
                      [errors]="title.api.state.meta.errors"
                    ></div>
                  }
                </div>
              </ng-container>
              <ng-container
                [tanstackField]="form"
                name="description"
                #description="field"
              >
                <div
                  kuiField
                  [attr.data-invalid]="
                    isInvalid(description.api) ? 'true' : null
                  "
                >
                  <label kuiFieldLabel [attr.for]="description.api.name">
                    Description
                  </label>
                  <div kuiInputGroup>
                    <textarea
                      kuiInputGroupTextarea
                      [id]="description.api.name"
                      [name]="description.api.name"
                      [value]="description.api.state.value"
                      (blur)="description.api.handleBlur()"
                      (input)="
                        description.api.handleChange($any($event.target).value)
                      "
                      placeholder="I'm having an issue with the login button on mobile."
                      [attr.rows]="6"
                      [sx]="styles.bugReportFormInputGroupTextarea"
                      [attr.aria-invalid]="
                        isInvalid(description.api) ? 'true' : null
                      "
                    ></textarea>
                    <div kuiInputGroupAddon align="block-end">
                      <span
                        kuiInputGroupText
                        [sx]="styles.bugReportFormInputGroupText"
                        >{{ description.api.state.value.length }}/100
                        characters</span
                      >
                    </div>
                  </div>
                  <p kuiFieldDescription>
                    Include steps to reproduce, expected behavior, and what
                    actually happened.
                  </p>
                  @if (isInvalid(description.api)) {
                    <div
                      kuiFieldError
                      [errors]="description.api.state.meta.errors"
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
            <button kuiButton type="submit" form="bug-report-form">
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class BugReportForm {
  protected readonly form = injectForm({
    defaultValues: {
      title: "",
      description: "",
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
