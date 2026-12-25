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
} from "../ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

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
    maxWidth: { [breakpoint.sm]: containerSize.lg },
  }),
  selectTrigger: css({
    minWidth: { "*": null, base: "120px" },
  }),
}

const spokenLanguages = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Italian", value: "it" },
  { label: "Chinese", value: "zh" },
  { label: "Japanese", value: "ja" },
] as const

/** What the trigger shows for each value: the select reads it from `items`. */
const languageItems = [{ label: "Auto", value: "auto" }, ...spokenLanguages]

const formSchema = z.object({
  language: z
    .string()
    .min(1, "Please select your spoken language.")
    .refine((val) => val !== "auto", {
      message:
        "Auto-detection is not allowed. Please select a specific language.",
    }),
})

@Component({
  selector: "form-tanstack-select",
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
    Select,
    SelectContent,
    SelectItem,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    SxDirective,
    TanStackField,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Language Preferences</div>
          <div kuiCardDescription>Select your preferred spoken language.</div>
        </div>
        <div kuiCardContent>
          <form id="form-tanstack-select" (submit)="submit($event)">
            <div kuiFieldGroup>
              <ng-container
                [tanstackField]="form"
                name="language"
                #languageField="field"
              >
                <div
                  kuiField
                  orientation="responsive"
                  [attr.data-invalid]="
                    isInvalid(languageField.api) ? 'true' : null
                  "
                >
                  <div kuiFieldContent>
                    <label kuiFieldLabel for="form-tanstack-select-language"
                      >Spoken Language</label
                    >
                    <p kuiFieldDescription>
                      For best results, select the language you speak.
                    </p>
                    @if (isInvalid(languageField.api)) {
                      <div
                        kuiFieldError
                        [errors]="languageField.api.state.meta.errors"
                      ></div>
                    }
                  </div>
                  <ng-container
                    kuiSelect
                    [items]="languageItems"
                    [value]="languageField.api.state.value"
                    (valueChange)="languageField.api.handleChange(text($event))"
                  >
                    <button
                      kuiSelectTrigger
                      id="form-tanstack-select-language"
                      [attr.aria-invalid]="
                        isInvalid(languageField.api) ? 'true' : null
                      "
                      [sx]="styles.selectTrigger"
                    >
                      <span kuiSelectValue placeholder="Select"></span>
                    </button>
                    <div kuiSelectContent>
                      <div kuiSelectItem value="auto">Auto</div>
                      <div kuiSelectSeparator></div>
                      @for (language of spokenLanguages; track language.value) {
                        <div kuiSelectItem [value]="language.value">
                          {{ language.label }}
                        </div>
                      }
                    </div>
                  </ng-container>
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
            <button kuiButton type="submit" form="form-tanstack-select">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormTanstackSelect {
  protected readonly form = injectForm({
    defaultValues: {
      language: "",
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
  protected readonly spokenLanguages = spokenLanguages
  protected readonly languageItems = languageItems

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
