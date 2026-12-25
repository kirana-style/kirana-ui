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
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "../ui/field"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"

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

const plans = [
  {
    id: "starter",
    title: "Starter (100K tokens/month)",
    description: "For everyday use with basic features.",
  },
  {
    id: "pro",
    title: "Pro (1M tokens/month)",
    description: "For advanced AI usage with more features.",
  },
  {
    id: "enterprise",
    title: "Enterprise (Unlimited tokens)",
    description: "For large teams and heavy usage.",
  },
] as const

const formSchema = z.object({
  plan: z.string().min(1, "You must select a subscription plan to continue."),
})

@Component({
  selector: "form-tanstack-radiogroup",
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
    FieldLegend,
    FieldSet,
    FieldTitle,
    RadioGroup,
    RadioGroupItem,
    SxDirective,
    TanStackField,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Subscription Plan</div>
          <div kuiCardDescription>See pricing and features for each plan.</div>
        </div>
        <div kuiCardContent>
          <form id="form-tanstack-radiogroup" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="plan"
                #planField="field"
              >
                <fieldset kuiFieldSet>
                  <legend kuiFieldLegend>Plan</legend>
                  <p kuiFieldDescription>
                    You can upgrade or downgrade your plan at any time.
                  </p>
                  <div
                    kuiRadioGroup
                    [value]="planField.api.state.value"
                    (valueChange)="planField.api.handleChange(text($event))"
                  >
                    @for (plan of plans; track plan.id) {
                      <label
                        kuiFieldLabel
                        [attr.for]="'form-tanstack-radiogroup-' + plan.id"
                      >
                        <div
                          kuiField
                          orientation="horizontal"
                          [attr.data-invalid]="
                            isInvalid(planField.api) ? 'true' : null
                          "
                        >
                          <div kuiFieldContent>
                            <div kuiFieldTitle>{{ plan.title }}</div>
                            <p kuiFieldDescription>{{ plan.description }}</p>
                          </div>
                          <span
                            kuiRadioGroupItem
                            [value]="plan.id"
                            [id]="'form-tanstack-radiogroup-' + plan.id"
                            [aria-invalid]="
                              isInvalid(planField.api) ? true : undefined
                            "
                          ></span>
                        </div>
                      </label>
                    }
                  </div>
                  @if (isInvalid(planField.api)) {
                    <div
                      kuiFieldError
                      [errors]="planField.api.state.meta.errors"
                    ></div>
                  }
                </fieldset>
              </ng-container>
            </div>
          </form>
        </div>
        <div kuiCardFooter>
          <div kuiField orientation="horizontal">
            <button kuiButton variant="outline" (click)="form.reset()">
              Reset
            </button>
            <button kuiButton type="submit" form="form-tanstack-radiogroup">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackRadioGroup {
  protected readonly form = injectForm({
    defaultValues: {
      plan: "",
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
  protected readonly plans = plans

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

  protected submit(event: SubmitEvent) {
    event.preventDefault()
    void this.form.handleSubmit()
  }
}
