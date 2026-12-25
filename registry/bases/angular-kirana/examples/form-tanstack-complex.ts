import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, props as styleProps, select } from "@kirana-style/core"
import { TanStackField, injectForm } from "@tanstack/angular-form"
import { toast } from "ngx-sonner"
import * as z from "zod"
import { containerSize, space } from "../../../core/scales"
import { radius } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
import { SubmittedValues } from "../components/submitted-values"
import { Button } from "../ui/button"
import { Card, CardContent, CardFooter } from "../ui/card"
import { Checkbox } from "../ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "../ui/field"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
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
    maxWidth: { "*": null, base: containerSize.sm },
  }),
  field: css({
    justifyContent: { "*": null, base: "flex-end" },
  }),
}

const addons = [
  {
    id: "analytics",
    title: "Analytics",
    description: "Advanced analytics and reporting",
  },
  {
    id: "backup",
    title: "Backup",
    description: "Automated daily backups",
  },
  {
    id: "support",
    title: "Priority Support",
    description: "24/7 premium customer support",
  },
] as const

/** What the trigger shows for each value: the select reads it from `items`. */
const billingPeriods = [
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
]

const formSchema = z.object({
  plan: z
    .string({
      error: "Please select a subscription plan",
    })
    .min(1, "Please select a subscription plan")
    .refine((value) => value === "basic" || value === "pro", {
      message: "Invalid plan selection. Please choose Basic or Pro",
    }),
  billingPeriod: z
    .string({
      error: "Please select a billing period",
    })
    .min(1, "Please select a billing period"),
  addons: z
    .array(z.string())
    .min(1, "Please select at least one add-on")
    .max(3, "You can select up to 3 add-ons")
    .refine(
      (value) => value.every((addon) => addons.some((a) => a.id === addon)),
      {
        message: "You selected an invalid add-on",
      }
    ),
  emailNotifications: z.boolean(),
})

@Component({
  selector: "form-tanstack-complex",
  imports: [
    Button,
    Card,
    CardContent,
    CardFooter,
    Checkbox,
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
    RadioGroup,
    RadioGroupItem,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    SxDirective,
    TanStackField,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardContent>
          <form id="subscription-form" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="plan"
                #planField="field"
              >
                <fieldset kuiFieldSet>
                  <legend kuiFieldLegend>Subscription Plan</legend>
                  <p kuiFieldDescription>Choose your subscription plan.</p>
                  <div
                    kuiRadioGroup
                    [value]="planField.api.state.value"
                    (valueChange)="planField.api.handleChange(text($event))"
                  >
                    <label kuiFieldLabel for="basic">
                      <div
                        kuiField
                        orientation="horizontal"
                        [attr.data-invalid]="
                          isInvalid(planField.api) ? 'true' : null
                        "
                      >
                        <div kuiFieldContent>
                          <div kuiFieldTitle>Basic</div>
                          <p kuiFieldDescription>
                            For individuals and small teams
                          </p>
                        </div>
                        <span
                          kuiRadioGroupItem
                          value="basic"
                          id="basic"
                          [aria-invalid]="
                            isInvalid(planField.api) ? true : undefined
                          "
                        ></span>
                      </div>
                    </label>
                    <label kuiFieldLabel for="pro">
                      <div
                        kuiField
                        orientation="horizontal"
                        [attr.data-invalid]="
                          isInvalid(planField.api) ? 'true' : null
                        "
                      >
                        <div kuiFieldContent>
                          <div kuiFieldTitle>Pro</div>
                          <p kuiFieldDescription>
                            For businesses with higher demands
                          </p>
                        </div>
                        <span
                          kuiRadioGroupItem
                          value="pro"
                          id="pro"
                          [aria-invalid]="
                            isInvalid(planField.api) ? true : undefined
                          "
                        ></span>
                      </div>
                    </label>
                  </div>
                  @if (isInvalid(planField.api)) {
                    <div
                      kuiFieldError
                      [errors]="planField.api.state.meta.errors"
                    ></div>
                  }
                </fieldset>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container
                [tanstackField]="form"
                name="billingPeriod"
                #billingPeriodField="field"
              >
                <div
                  kuiField
                  [attr.data-invalid]="
                    isInvalid(billingPeriodField.api) ? 'true' : null
                  "
                >
                  <label kuiFieldLabel for="billingPeriod"
                    >Billing Period</label
                  >
                  <ng-container
                    kuiSelect
                    [items]="billingPeriods"
                    [value]="billingPeriodField.api.state.value"
                    (valueChange)="
                      billingPeriodField.api.handleChange(text($event))
                    "
                  >
                    <button
                      kuiSelectTrigger
                      id="billingPeriod"
                      [attr.aria-invalid]="
                        isInvalid(billingPeriodField.api) ? 'true' : null
                      "
                    >
                      <span kuiSelectValue placeholder="Select"></span>
                    </button>
                    <div kuiSelectContent>
                      <div kuiSelectItem value="monthly">Monthly</div>
                      <div kuiSelectItem value="yearly">Yearly</div>
                    </div>
                  </ng-container>
                  <p kuiFieldDescription>
                    Choose how often you want to be billed.
                  </p>
                  @if (isInvalid(billingPeriodField.api)) {
                    <div
                      kuiFieldError
                      [errors]="billingPeriodField.api.state.meta.errors"
                    ></div>
                  }
                </div>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container
                [tanstackField]="form"
                name="addons"
                mode="array"
                #addonsField="field"
              >
                <fieldset kuiFieldSet>
                  <legend kuiFieldLegend>Add-ons</legend>
                  <p kuiFieldDescription>
                    Select additional features you'd like to include.
                  </p>
                  <div kuiFieldGroup data-slot="checkbox-group">
                    @for (addon of addons; track addon.id) {
                      <div
                        kuiField
                        orientation="horizontal"
                        [attr.data-invalid]="
                          isInvalid(addonsField.api) ? 'true' : null
                        "
                      >
                        <span
                          kuiCheckbox
                          [id]="addon.id"
                          [aria-invalid]="
                            isInvalid(addonsField.api) ? true : undefined
                          "
                          [checked]="
                            addonsField.api.state.value.includes(addon.id)
                          "
                          (checkedChange)="
                            toggle(addonsField.api, addon.id, $event)
                          "
                        ></span>
                        <div kuiFieldContent>
                          <label kuiFieldLabel [attr.for]="addon.id">{{
                            addon.title
                          }}</label>
                          <p kuiFieldDescription>{{ addon.description }}</p>
                        </div>
                      </div>
                    }
                  </div>
                  @if (isInvalid(addonsField.api)) {
                    <div
                      kuiFieldError
                      [errors]="addonsField.api.state.meta.errors"
                    ></div>
                  }
                </fieldset>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container
                [tanstackField]="form"
                name="emailNotifications"
                #emailNotificationsField="field"
              >
                <div
                  kuiField
                  orientation="horizontal"
                  [attr.data-invalid]="
                    isInvalid(emailNotificationsField.api) ? 'true' : null
                  "
                >
                  <div kuiFieldContent>
                    <label kuiFieldLabel for="emailNotifications"
                      >Email Notifications</label
                    >
                    <p kuiFieldDescription>
                      Receive email updates about your subscription
                    </p>
                  </div>
                  <span
                    kuiSwitch
                    id="emailNotifications"
                    [checked]="emailNotificationsField.api.state.value"
                    (checkedChange)="
                      emailNotificationsField.api.handleChange($event)
                    "
                    [aria-invalid]="
                      isInvalid(emailNotificationsField.api) ? true : undefined
                    "
                  ></span>
                  @if (isInvalid(emailNotificationsField.api)) {
                    <div
                      kuiFieldError
                      [errors]="emailNotificationsField.api.state.meta.errors"
                    ></div>
                  }
                </div>
              </ng-container>
            </div>
          </form>
        </div>
        <div kuiCardFooter>
          <div kuiField orientation="horizontal" [sx]="styles.field">
            <button kuiButton type="submit" form="subscription-form">
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackComplex {
  protected readonly form = injectForm({
    defaultValues: {
      plan: "basic",
      billingPeriod: "monthly",
      addons: [] as string[],
      emailNotifications: false,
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
  protected readonly addons = addons
  protected readonly billingPeriods = billingPeriods

  /** A field is shown invalid once it has been touched and its value fails the schema. */
  protected isInvalid(field: {
    state: { meta: { isTouched: boolean; isValid: boolean } }
  }) {
    return field.state.meta.isTouched && !field.state.meta.isValid
  }

  /** A control's new value as the field's text: none is the empty string. */
  protected text(value: unknown) {
    return typeof value === "string" ? value : ""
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
