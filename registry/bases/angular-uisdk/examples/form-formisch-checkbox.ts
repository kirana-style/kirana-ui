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
import {
  breakpoint,
  containerSize,
  fontWeight,
  space,
} from "../../../core/scales"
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
import { Checkbox } from "../ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "../ui/field"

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
  fieldLabel: css({
    fontWeight: { "*": null, base: fontWeight.normal },
  }),
  fieldLabel2: css({
    fontWeight: { "*": null, base: fontWeight.normal },
  }),
}

const tasks = [
  {
    id: "push",
    label: "Push notifications",
  },
  {
    id: "email",
    label: "Email notifications",
  },
] as const

const FormSchema = v.object({
  responses: v.boolean(),
  tasks: v.pipe(
    v.array(v.string()),
    v.minLength(1, "Please select at least one notification type."),
    v.check(
      (value) => value.every((task) => tasks.some((t) => t.id === task)),
      "Invalid notification type selected."
    )
  ),
})

@Component({
  selector: "form-formisch-checkbox",
  imports: [
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Checkbox,
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FormischField,
    FormischForm,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Notifications</div>
          <div kuiCardDescription>Manage your notification preferences.</div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-checkbox"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['responses'] of form; let field">
                <div>
                  <fieldset
                    kuiFieldSet
                    [attr.data-invalid]="
                      field.errors() !== null ? 'true' : null
                    "
                  >
                    <legend kuiFieldLegend variant="label">Responses</legend>
                    <p kuiFieldDescription>
                      Get notified for requests that take time, like research or
                      image generation.
                    </p>
                    <div kuiFieldGroup data-slot="checkbox-group">
                      <div kuiField orientation="horizontal">
                        <span
                          kuiCheckbox
                          id="form-formisch-checkbox-responses"
                          [checked]="field.input()"
                          (checkedChange)="field.setInput($event)"
                          [disabled]="true"
                        ></span>
                        <label
                          kuiFieldLabel
                          for="form-formisch-checkbox-responses"
                          [sx]="styles.fieldLabel"
                          >Push notifications</label
                        >
                      </div>
                    </div>
                  </fieldset>
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </div>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container *formischField="['tasks'] of form; let field">
                <div kuiFieldGroup>
                  <fieldset
                    kuiFieldSet
                    [attr.data-invalid]="
                      field.errors() !== null ? 'true' : null
                    "
                  >
                    <legend kuiFieldLegend variant="label">Tasks</legend>
                    <p kuiFieldDescription>
                      Get notified when tasks you've created have updates.
                    </p>
                    <div kuiFieldGroup data-slot="checkbox-group">
                      @for (task of tasks; track task.id) {
                        <div
                          kuiField
                          orientation="horizontal"
                          [attr.data-invalid]="
                            field.errors() !== null ? 'true' : null
                          "
                        >
                          <span
                            kuiCheckbox
                            [id]="'form-formisch-checkbox-' + task.id"
                            [aria-invalid]="
                              field.errors() !== null ? true : undefined
                            "
                            [checked]="(field.input() ?? []).includes(task.id)"
                            (checkedChange)="
                              field.setInput(
                                toggled(field.input() ?? [], task.id, $event)
                              )
                            "
                          ></span>
                          <label
                            kuiFieldLabel
                            [attr.for]="'form-formisch-checkbox-' + task.id"
                            [sx]="styles.fieldLabel2"
                            >{{ task.label }}</label
                          >
                        </div>
                      }
                    </div>
                  </fieldset>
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
            <button kuiButton type="submit" form="form-formisch-checkbox">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischCheckbox {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      responses: true,
      tasks: [],
    },
  })
  protected readonly styles = styles
  protected readonly page = page
  protected readonly reset = reset
  protected readonly tasks = tasks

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

  /** `list` with `id` in it once its box is checked, and without it once it is not. */
  protected toggled(list: readonly string[], id: string, checked: boolean) {
    return checked ? [...list, id] : list.filter((value) => value !== id)
  }
}
