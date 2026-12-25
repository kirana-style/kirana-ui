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

const FormSchema = v.object({
  language: v.pipe(
    v.string(),
    v.minLength(1, "Please select your spoken language."),
    v.check(
      (value) => value !== "auto",
      "Auto-detection is not allowed. Please select a specific language."
    )
  ),
})

@Component({
  selector: "form-formisch-select",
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
    FormischField,
    FormischForm,
    Select,
    SelectContent,
    SelectItem,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div kuiCard [sx]="styles.card">
        <div kuiCardHeader>
          <div kuiCardTitle>Language Preferences</div>
          <div kuiCardDescription>Select your preferred spoken language.</div>
        </div>
        <div kuiCardContent>
          <form
            id="form-formisch-select"
            [formischForm]="form"
            [formischSubmit]="handleSubmit"
          >
            <div kuiFieldGroup>
              <ng-container *formischField="['language'] of form; let field">
                <div
                  kuiField
                  orientation="responsive"
                  [attr.data-invalid]="field.errors() !== null ? 'true' : null"
                >
                  <div kuiFieldContent>
                    <label kuiFieldLabel for="form-formisch-select-language"
                      >Spoken Language</label
                    >
                    <p kuiFieldDescription>
                      For best results, select the language you speak.
                    </p>
                    @if (field.errors(); as errors) {
                      <div kuiFieldError [errors]="messages(errors)"></div>
                    }
                  </div>
                  <ng-container
                    kuiSelect
                    [items]="languageItems"
                    [value]="field.input()"
                    (valueChange)="field.setInput(text($event))"
                  >
                    <button
                      kuiSelectTrigger
                      id="form-formisch-select-language"
                      [attr.aria-invalid]="
                        field.errors() !== null ? 'true' : null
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
            <button kuiButton variant="outline" (click)="reset(form)">
              Reset
            </button>
            <button kuiButton type="submit" form="form-formisch-select">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class FormFormischSelect {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      language: "",
    },
  })
  protected readonly styles = styles
  protected readonly page = page
  protected readonly reset = reset
  protected readonly spokenLanguages = spokenLanguages
  protected readonly languageItems = languageItems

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
