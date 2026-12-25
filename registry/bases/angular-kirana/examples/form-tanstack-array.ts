import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, props as styleProps, select } from "@kirana-style/core"
import { TanStackField, injectForm } from "@tanstack/angular-form"
import { toast } from "ngx-sonner"
import * as z from "zod"
import { cardCtx } from "../../../core/context"
import { breakpoint, containerSize, space } from "../../../core/scales"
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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "../ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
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
  card: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
  cardHeader: css({
    borderBottomWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderBottomColor: theme.border,
    borderStyle: { "*": null, base: "solid" },
    // The header's `[.border-b]:pb-(--card-spacing)`, which a class name cannot reach here.
    paddingBlockEnd: cardCtx.spacing,
  }),
  fieldSet: css({
    gap: { "*": null, base: space[4] },
  }),
  fieldGroup: css({
    gap: { "*": null, base: space[4] },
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

const formSchema = z.object({
  emails: z
    .array(
      z.object({
        address: z.string().email("Enter a valid email address."),
      })
    )
    .min(1, "Add at least one email address.")
    .max(5, "You can add up to 5 email addresses."),
})

@Component({
  selector: "form-tanstack-array",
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
    FieldLegend,
    FieldSet,
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    SxDirective,
    TanStackField,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader [sx]="styles.cardHeader">
          <div kuiCardTitle>Contact Emails</div>
          <div kuiCardDescription>Manage your contact email addresses.</div>
        </div>
        <div kuiCardContent>
          <form id="form-tanstack-array" (submit)="submit($event)">
            <ng-container
              [tanstackField]="form"
              name="emails"
              mode="array"
              #emailsField="field"
            >
              <fieldset kuiFieldSet [sx]="styles.fieldSet">
                <legend kuiFieldLegend variant="label">Email Addresses</legend>
                <p kuiFieldDescription>
                  Add up to 5 email addresses where we can contact you.
                </p>
                <div kuiFieldGroup [sx]="styles.fieldGroup">
                  @for (email of emailsField.api.state.value; track $index) {
                    <ng-container
                      [tanstackField]="form"
                      [name]="addressOf($index)"
                      #addressField="field"
                    >
                      <div
                        kuiField
                        orientation="horizontal"
                        [attr.data-invalid]="
                          isInvalid(addressField.api) ? 'true' : null
                        "
                      >
                        <div kuiFieldContent>
                          <div kuiInputGroup>
                            <input
                              kuiInputGroupInput
                              [id]="'form-tanstack-array-email-' + $index"
                              [name]="addressField.api.name"
                              [value]="addressField.api.state.value"
                              (blur)="addressField.api.handleBlur()"
                              (input)="
                                addressField.api.handleChange(
                                  $any($event.target).value
                                )
                              "
                              [attr.aria-invalid]="
                                isInvalid(addressField.api) ? 'true' : null
                              "
                              placeholder="name@example.com"
                              type="email"
                              autocomplete="email"
                            />
                            @if (emailsField.api.state.value.length > 1) {
                              <div kuiInputGroupAddon align="inline-end">
                                <button
                                  kuiInputGroupButton
                                  variant="ghost"
                                  size="icon-xs"
                                  (click)="emailsField.api.removeValue($index)"
                                  [attr.aria-label]="
                                    'Remove email ' + ($index + 1)
                                  "
                                >
                                  <svg
                                    iconPlaceholder
                                    lucide="XIcon"
                                    tabler="IconX"
                                    hugeicons="Cancel01Icon"
                                    phosphor="XIcon"
                                    remixicon="RiCloseLine"
                                  ></svg>
                                </button>
                              </div>
                            }
                          </div>
                          @if (isInvalid(addressField.api)) {
                            <div
                              kuiFieldError
                              [errors]="addressField.api.state.meta.errors"
                            ></div>
                          }
                        </div>
                      </div>
                    </ng-container>
                  }
                  <button
                    kuiButton
                    variant="outline"
                    size="sm"
                    (click)="emailsField.api.pushValue({ address: '' })"
                    [disabled]="emailsField.api.state.value.length >= 5"
                  >
                    Add Email Address
                  </button>
                </div>
                @if (isInvalid(emailsField.api)) {
                  <div
                    kuiFieldError
                    [errors]="emailsField.api.state.meta.errors"
                  ></div>
                }
              </fieldset>
            </ng-container>
          </form>
        </div>
        <div kuiCardFooter [sx]="styles.cardFooter">
          <div kuiField orientation="horizontal">
            <button kuiButton variant="outline" (click)="form.reset()">
              Reset
            </button>
            <button kuiButton type="submit" form="form-tanstack-array">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackArray {
  protected readonly form = injectForm({
    defaultValues: {
      emails: [{ address: "" }],
    },
    validators: {
      onBlur: formSchema,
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

  /** The name of the array's `index`th address field. */
  protected addressOf(index: number) {
    return `emails[${index}].address` as const
  }

  protected submit(event: SubmitEvent) {
    event.preventDefault()
    void this.form.handleSubmit()
  }
}
