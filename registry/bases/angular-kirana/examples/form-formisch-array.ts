import { Component } from "@angular/core"
import {
  FormischControl,
  FormischField,
  FormischFieldArray,
  FormischForm,
  injectForm,
  insert,
  remove,
  reset,
} from "@formisch/angular"
import { SxDirective } from "@kirana-style/angular"
import { css, props as styleProps, select } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import * as v from "valibot"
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

const FormSchema = v.object({
  emails: v.pipe(
    v.array(
      v.object({
        address: v.pipe(
          v.string(),
          v.nonEmpty("Enter an email address."),
          v.email("Enter a valid email address.")
        ),
      })
    ),
    v.minLength(1, "Add at least one email address."),
    v.maxLength(5, "You can add up to 5 email addresses.")
  ),
})

@Component({
  selector: "form-formisch-array",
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
    FormischControl,
    FormischField,
    FormischFieldArray,
    FormischForm,
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader [sx]="styles.cardHeader">
          <div kuiCardTitle>Contact Emails</div>
          <div kuiCardDescription>Manage your contact email addresses.</div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-array"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <ng-container
              *formischFieldArray="['emails'] of form; let fieldArray"
            >
              <fieldset kuiFieldSet [sx]="styles.fieldSet">
                <legend kuiFieldLegend variant="label">Email Addresses</legend>
                <p kuiFieldDescription>
                  Add up to 5 email addresses where we can contact you.
                </p>
                <div kuiFieldGroup [sx]="styles.fieldGroup">
                  @for (
                    item of fieldArray.items();
                    track item;
                    let index = $index
                  ) {
                    <ng-container
                      *formischField="
                        ['emails', index, 'address'] of form;
                        let field
                      "
                    >
                      <div
                        kuiField
                        orientation="horizontal"
                        [attr.data-invalid]="
                          field.errors() !== null ? 'true' : null
                        "
                      >
                        <div kuiFieldContent>
                          <div kuiInputGroup>
                            <input
                              kuiInputGroupInput
                              [formischControl]="field"
                              [id]="'form-formisch-array-email-' + index"
                              placeholder="name@example.com"
                              type="email"
                              autocomplete="email"
                            />
                            @if (fieldArray.items().length > 1) {
                              <div kuiInputGroupAddon align="inline-end">
                                <button
                                  kuiInputGroupButton
                                  variant="ghost"
                                  size="icon-xs"
                                  (click)="
                                    remove(form, {
                                      path: ['emails'],
                                      at: index,
                                    })
                                  "
                                  [attr.aria-label]="
                                    'Remove email ' + (index + 1)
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
                          @if (field.errors(); as errors) {
                            <div
                              kuiFieldError
                              [errors]="messages(errors)"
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
                    (click)="
                      insert(form, {
                        path: ['emails'],
                        initialInput: { address: '' },
                      })
                    "
                    [disabled]="fieldArray.items().length >= 5"
                  >
                    Add Email Address
                  </button>
                </div>
                @if (fieldArray.errors(); as errors) {
                  <div kuiFieldError [errors]="messages(errors)"></div>
                }
              </fieldset>
            </ng-container>
          </form>
        </div>
        <div kuiCardFooter [sx]="styles.cardFooter">
          <div kuiField orientation="horizontal">
            <button kuiButton variant="outline" (click)="reset(form)">
              Reset
            </button>
            <button kuiButton type="submit" form="form-formisch-array">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischArray {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      emails: [{ address: "" }, { address: "" }],
    },
  })
  protected readonly styles = styles
  protected readonly page = page
  protected readonly reset = reset
  protected readonly insert = insert
  protected readonly remove = remove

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
