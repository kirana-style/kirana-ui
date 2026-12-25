import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { z } from "zod"
import { containerSize, space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
} from "../ui/card"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  minW0: css({ minWidth: space[0] }),
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  full: css({ width: "100%" }),
}

const items = [
  { name: "detail", required: true },
  { name: "audience", required: true },
] as const

const questionnaireSchema = z
  .object({
    detail: z.enum(["summary", "complete"]),
    audience: z.enum(["team", "public"]),
  })
  .superRefine((answers, context) => {
    if (answers.audience === "public" && answers.detail === "summary") {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Public answers need enough context. Choose a complete answer.",
        path: ["detail"],
      })
    }
  })

type QuestionnaireItemName = keyof z.infer<typeof questionnaireSchema>
type QuestionnaireErrors = Partial<Record<QuestionnaireItemName, string>>

@Component({
  selector: "questionnaire-validation",
  imports: [
    Card,
    CardAction,
    CardContent,
    CardFooter,
    CardHeader,
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireNext,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSubmit,
    QuestionnaireTitle,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <form
        kuiQuestionnaire
        [(item)]="item"
        [sx]="styles.mxAutoMaxWMd"
        [items]="items"
        (submit)="handleSubmit($event)"
      >
        <div kuiCard [sx]="styles.full">
          <fieldset
            kuiQuestionnaireItem
            [invalid]="!!errors().detail"
            name="detail"
            required
          >
            <div kuiCardHeader>
              <legend kuiQuestionnaireTitle>
                How much detail should the answer include?
              </legend>
              <p kuiQuestionnaireDescription>Choose the response depth.</p>
              <div kuiCardAction>
                <div
                  kuiQuestionnaireProgress
                  #detailProgress="kuiQuestionnaireProgress"
                  [sx]="styles.minW0"
                >
                  {{ detailProgress.state().current }} /
                  {{ detailProgress.state().total }}
                </div>
              </div>
            </div>
            <div kuiCardContent>
              <div kuiQuestionnaireChoices>
                <label
                  kuiQuestionnaireChoice
                  value="summary"
                  (change)="clearError('detail')"
                >
                  Concise summary
                </label>
                <label
                  kuiQuestionnaireChoice
                  value="complete"
                  (change)="clearError('detail')"
                >
                  Complete answer
                </label>
              </div>
              <!-- The default message while the schema has none. -->
              @if (errors().detail; as message) {
                <p kuiQuestionnaireError>{{ message }}</p>
              } @else {
                <p kuiQuestionnaireError></p>
              }
            </div>
          </fieldset>

          <fieldset
            kuiQuestionnaireItem
            [invalid]="!!errors().audience"
            name="audience"
            required
          >
            <div kuiCardHeader>
              <legend kuiQuestionnaireTitle>Who will read the answer?</legend>
              <p kuiQuestionnaireDescription>
                Public answers require complete context.
              </p>
              <div kuiCardAction>
                <div
                  kuiQuestionnaireProgress
                  #audienceProgress="kuiQuestionnaireProgress"
                  [sx]="styles.minW0"
                >
                  {{ audienceProgress.state().current }} /
                  {{ audienceProgress.state().total }}
                </div>
              </div>
            </div>
            <div kuiCardContent>
              <div kuiQuestionnaireChoices>
                <label
                  kuiQuestionnaireChoice
                  value="team"
                  (change)="clearError('audience')"
                >
                  My team
                </label>
                <label
                  kuiQuestionnaireChoice
                  value="public"
                  (change)="clearError('audience')"
                >
                  Public audience
                </label>
              </div>
              @if (errors().audience; as message) {
                <p kuiQuestionnaireError>{{ message }}</p>
              } @else {
                <p kuiQuestionnaireError></p>
              }
            </div>
          </fieldset>

          <div kuiCardFooter>
            <div kuiQuestionnaireActions>
              <button kuiQuestionnairePrevious></button>
              <button kuiQuestionnaireNext>Next</button>
              <button kuiQuestionnaireSubmit>Validate answers</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireValidation {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly page = page
  protected readonly item = signal<string | undefined>("detail")
  protected readonly errors = signal<QuestionnaireErrors>({})

  protected clearError(name: QuestionnaireItemName) {
    if (!this.errors()[name]) return
    const nextErrors = { ...this.errors() }
    delete nextErrors[name]
    this.errors.set(nextErrors)
  }

  protected handleSubmit(event: SubmitEvent) {
    event.preventDefault()

    const result = questionnaireSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget as HTMLFormElement))
    )

    if (result.success) {
      this.errors.set({})
      toast("Agent response configured", {
        description: `Detail: ${result.data.detail} · Audience: ${result.data.audience}`,
      })
      return
    }

    const nextErrors: QuestionnaireErrors = {}

    for (const issue of result.error.issues) {
      const name = issue.path[0]

      if ((name === "detail" || name === "audience") && !nextErrors[name]) {
        nextErrors[name] = issue.message
      }
    }

    const firstInvalidItem = result.error.issues[0]?.path[0]

    this.errors.set(nextErrors)

    if (firstInvalidItem === "detail" || firstInvalidItem === "audience") {
      this.item.set(firstInvalidItem)
    }
  }
}
