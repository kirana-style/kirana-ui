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

const FormSchema = v.object({
  plan: v.pipe(
    v.string(),
    v.minLength(1, "You must select a subscription plan to continue.")
  ),
})

@Component({
  selector: "form-formisch-radiogroup",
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
    FormischField,
    FormischForm,
    RadioGroup,
    RadioGroupItem,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Subscription Plan</div>
          <div kuiCardDescription>See pricing and features for each plan.</div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-radiogroup"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['plan'] of form; let field">
                <fieldset
                  kuiFieldSet
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <legend kuiFieldLegend>Plan</legend>
                  <p kuiFieldDescription>
                    You can upgrade or downgrade your plan at any time.
                  </p>
                  <div
                    kuiRadioGroup
                    [value]="field.input()"
                    (valueChange)="field.setInput(text($event))"
                  >
                    @for (plan of plans; track plan.id) {
                      <label
                        kuiFieldLabel
                        [attr.for]="'form-formisch-radiogroup-' + plan.id"
                      >
                        <div
                          kuiField
                          orientation="horizontal"
                          [attr.data-invalid]="
                            field.errors() !== null ? 'true' : null
                          "
                        >
                          <div kuiFieldContent>
                            <div kuiFieldTitle>{{ plan.title }}</div>
                            <p kuiFieldDescription>{{ plan.description }}</p>
                          </div>
                          <span
                            kuiRadioGroupItem
                            [value]="plan.id"
                            [id]="'form-formisch-radiogroup-' + plan.id"
                            [aria-invalid]="
                              field.errors() !== null ? true : undefined
                            "
                          ></span>
                        </div>
                      </label>
                    }
                  </div>
                  @if (field.errors(); as errors) {
                    <div kuiFieldError [errors]="messages(errors)"></div>
                  }
                </fieldset>
              </ng-container>
            </div>
          </form>
        </div>
        <div kuiCardFooter>
          <div kuiField orientation="horizontal">
            <button kuiButton variant="outline" (click)="reset(form)">
              Reset
            </button>
            <button kuiButton type="submit" form="form-formisch-radiogroup">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischRadioGroup {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      plan: "",
    },
  })
  protected readonly styles = styles
  protected readonly page = page
  protected readonly reset = reset
  protected readonly plans = plans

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
}
