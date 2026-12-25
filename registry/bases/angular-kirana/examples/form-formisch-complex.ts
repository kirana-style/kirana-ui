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
import { cardCtx } from "../../../core/context"
import { containerSize, space } from "../../../core/scales"
import { radius, theme } from "../../../core/tokens"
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
  cardHeader: css({
    borderBottomWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderBottomColor: theme.border,
    borderStyle: { "*": null, base: "solid" },
    // The header's `[.border-b]:pb-(--card-spacing)`, which a class name cannot reach here.
    paddingBlockEnd: cardCtx.spacing,
  }),
  cardFooter: css({
    borderStyle: { "*": null, base: "solid" },
    borderTopWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderTopColor: theme.border,
    // The footer's `[.border-t]:pt-(--card-spacing)`, which a class name cannot reach here.
    paddingBlockStart: cardCtx.spacing,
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

const FormSchema = v.object({
  plan: v.pipe(
    v.string(),
    v.minLength(1, "Please select a subscription plan"),
    v.check(
      (value) => value === "basic" || value === "pro",
      "Invalid plan selection. Please choose Basic or Pro"
    )
  ),
  billingPeriod: v.pipe(
    v.string(),
    v.minLength(1, "Please select a billing period")
  ),
  addons: v.pipe(
    v.array(v.string()),
    v.minLength(1, "Please select at least one add-on"),
    v.maxLength(3, "You can select up to 3 add-ons"),
    v.check(
      (value) => value.every((addon) => addons.some((a) => a.id === addon)),
      "You selected an invalid add-on"
    )
  ),
  emailNotifications: v.boolean(),
})

@Component({
  selector: "form-formisch-complex",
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
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
    FormischField,
    FormischForm,
    RadioGroup,
    RadioGroupItem,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader [sx]="styles.cardHeader">
          <div kuiCardTitle>You're almost there!</div>
          <div kuiCardDescription>
            Choose your subscription plan and billing period.
          </div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-complex"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['plan'] of form; let field">
                <fieldset
                  kuiFieldSet
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <legend kuiFieldLegend variant="label">
                    Subscription Plan
                  </legend>
                  <p kuiFieldDescription>Choose your subscription plan.</p>
                  <div
                    kuiRadioGroup
                    [value]="field.input()"
                    (valueChange)="field.setInput(text($event))"
                  >
                    <label kuiFieldLabel for="form-formisch-complex-basic">
                      <div kuiField orientation="horizontal">
                        <div kuiFieldContent>
                          <div kuiFieldTitle>Basic</div>
                          <p kuiFieldDescription>
                            For individuals and small teams
                          </p>
                        </div>
                        <span
                          kuiRadioGroupItem
                          value="basic"
                          id="form-formisch-complex-basic"
                        ></span>
                      </div>
                    </label>
                    <label kuiFieldLabel for="form-formisch-complex-pro">
                      <div kuiField orientation="horizontal">
                        <div kuiFieldContent>
                          <div kuiFieldTitle>Pro</div>
                          <p kuiFieldDescription>
                            For businesses with higher demands
                          </p>
                        </div>
                        <span
                          kuiRadioGroupItem
                          value="pro"
                          id="form-formisch-complex-pro"
                        ></span>
                      </div>
                    </label>
                  </div>
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </fieldset>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container
                *formischField="['billingPeriod'] of form; let field"
              >
                <div
                  kuiField
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <label kuiFieldLabel for="form-formisch-complex-billingPeriod"
                    >Billing Period</label
                  >
                  <ng-container
                    kuiSelect
                    [items]="billingPeriods"
                    [value]="field.input()"
                    (valueChange)="field.setInput(text($event))"
                  >
                    <button
                      kuiSelectTrigger
                      id="form-formisch-complex-billingPeriod"
                      [attr.aria-invalid]="
                        field.errors() !== null ? 'true' : null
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
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </div>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container *formischField="['addons'] of form; let field">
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
                          field.errors() !== null ? 'true' : null
                        "
                      >
                        <span
                          kuiCheckbox
                          [id]="'form-formisch-complex-' + addon.id"
                          [aria-invalid]="
                            field.errors() !== null ? true : undefined
                          "
                          [checked]="(field.input() ?? []).includes(addon.id)"
                          (checkedChange)="
                            field.setInput(
                              toggled(field.input() ?? [], addon.id, $event)
                            )
                          "
                        ></span>
                        <div kuiFieldContent>
                          <label
                            kuiFieldLabel
                            [attr.for]="'form-formisch-complex-' + addon.id"
                            >{{ addon.title }}</label
                          >
                          <p kuiFieldDescription>{{ addon.description }}</p>
                        </div>
                      </div>
                    }
                  </div>
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </fieldset>
              </ng-container>
              <div kuiFieldSeparator></div>
              <ng-container
                *formischField="['emailNotifications'] of form; let field"
              >
                <div
                  kuiField
                  orientation="horizontal"
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <div kuiFieldContent>
                    <label
                      kuiFieldLabel
                      for="form-formisch-complex-emailNotifications"
                      >Email Notifications</label
                    >
                    <p kuiFieldDescription>
                      Receive email updates about your subscription
                    </p>
                  </div>
                  <span
                    kuiSwitch
                    id="form-formisch-complex-emailNotifications"
                    [checked]="field.input()"
                    (checkedChange)="field.setInput($event)"
                    [aria-invalid]="field.errors() !== null ? true : undefined"
                  ></span>
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </div>
              </ng-container>
            </div>
          </form>
        </div>
        <div kuiCardFooter [sx]="styles.cardFooter">
          <div kuiField>
            <button kuiButton type="submit" form="form-formisch-complex">
              Save Preferences
            </button>
            <button kuiButton variant="outline" (click)="reset(form)">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischComplex {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      plan: "basic",
      billingPeriod: "",
      addons: [],
      emailNotifications: false,
    },
  })
  protected readonly styles = styles
  protected readonly page = page
  protected readonly reset = reset
  protected readonly addons = addons
  protected readonly billingPeriods = billingPeriods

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

  /** A control's new value as the field's text: none is the empty string. */
  protected text(value: unknown) {
    return typeof value === "string" ? value : ""
  }

  /** `list` with `id` in it once its box is checked, and without it once it is not. */
  protected toggled(list: readonly string[], id: string, checked: boolean) {
    return checked ? [...list, id] : list.filter((value) => value !== id)
  }
}
