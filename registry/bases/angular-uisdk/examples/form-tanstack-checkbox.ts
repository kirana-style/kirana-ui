import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, props as styleProps, select } from "@kirana-style/core"
import { TanStackField, injectForm } from "@tanstack/angular-form"
import { toast } from "ngx-sonner"
import * as z from "zod"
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

const formSchema = z.object({
  responses: z.boolean(),
  tasks: z
    .array(z.string())
    .min(1, "Please select at least one notification type.")
    .refine(
      (value) => value.every((task) => tasks.some((t) => t.id === task)),
      {
        message: "Invalid notification type selected.",
      }
    ),
})

@Component({
  selector: "form-tanstack-checkbox",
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
    SxDirective,
    TanStackField,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Notifications</div>
          <div kuiCardDescription>Manage your notification preferences.</div>
        </div>
        <div kuiCardContent>
          <form id="form-tanstack-checkbox" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="responses"
                #responsesField="field"
              >
                <div>
                  <fieldset kuiFieldSet>
                    <legend kuiFieldLegend variant="label">Responses</legend>
                    <p kuiFieldDescription>
                      Get notified for requests that take time, like research or
                      image generation.
                    </p>
                    <div kuiFieldGroup data-slot="checkbox-group">
                      <div
                        kuiField
                        orientation="horizontal"
                        [attr.data-invalid]="
                          isInvalid(responsesField.api) ? 'true' : null
                        "
                      >
                        <span
                          kuiCheckbox
                          id="form-tanstack-checkbox-responses"
                          [checked]="responsesField.api.state.value"
                          (checkedChange)="
                            responsesField.api.handleChange($event)
                          "
                          [disabled]="true"
                        ></span>
                        <label
                          kuiFieldLabel
                          for="form-tanstack-checkbox-responses"
                          [sx]="styles.fieldLabel"
                          >Push notifications</label
                        >
                      </div>
                    </div>
                  </fieldset>
                  @if (isInvalid(responsesField.api)) {
                    <div
                      kuiFieldError
                      [errors]="responsesField.api.state.meta.errors"
                    ></div>
                  }
                </div>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container
                [tanstackField]="form"
                name="tasks"
                mode="array"
                #tasksField="field"
              >
                <div kuiFieldGroup>
                  <fieldset
                    kuiFieldSet
                    [attr.data-invalid]="
                      isInvalid(tasksField.api) ? 'true' : null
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
                            isInvalid(tasksField.api) ? 'true' : null
                          "
                        >
                          <span
                            kuiCheckbox
                            [id]="'form-tanstack-checkbox-' + task.id"
                            [aria-invalid]="
                              isInvalid(tasksField.api) ? true : undefined
                            "
                            [checked]="
                              tasksField.api.state.value.includes(task.id)
                            "
                            (checkedChange)="
                              toggle(tasksField.api, task.id, $event)
                            "
                          ></span>
                          <label
                            kuiFieldLabel
                            [attr.for]="'form-tanstack-checkbox-' + task.id"
                            [sx]="styles.fieldLabel2"
                            >{{ task.label }}</label
                          >
                        </div>
                      }
                    </div>
                  </fieldset>
                  @if (isInvalid(tasksField.api)) {
                    <div
                      kuiFieldError
                      [errors]="tasksField.api.state.meta.errors"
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
            <button kuiButton type="submit" form="form-tanstack-checkbox">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackCheckbox {
  protected readonly form = injectForm({
    defaultValues: {
      responses: true,
      tasks: [] as string[],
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
  protected readonly tasks = tasks

  /** A field is shown invalid once it has been touched and its value fails the schema. */
  protected isInvalid(field: {
    state: { meta: { isTouched: boolean; isValid: boolean } }
  }) {
    return field.state.meta.isTouched && !field.state.meta.isValid
  }

  /** The list field with `id` added when its box is checked, and taken out when it is not. */
  protected toggle(
    field: {
      state: { value: string[] }
      pushValue: (value: string) => void
      removeValue: (index: number) => unknown
    },
    id: string,
    checked: boolean
  ) {
    if (checked) {
      field.pushValue(id)
    } else {
      const index = field.state.value.indexOf(id)
      if (index > -1) {
        field.removeValue(index)
      }
    }
  }

  protected submit(event: SubmitEvent) {
    event.preventDefault()
    void this.form.handleSubmit()
  }
}
