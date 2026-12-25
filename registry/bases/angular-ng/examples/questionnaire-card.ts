import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import { questionnaire } from "../../../styles/questionnaire.styles"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  full: css({ width: "100%" }),
}

const items = [
  {
    choices: [{ value: "fix" }, { value: "refactor" }, { value: "docs" }],
    name: "task",
    required: true,
  },
  {
    choices: [{ value: "summary" }, { value: "files" }, { value: "review" }],
    name: "output",
    required: true,
  },
] as const

const taskTitleId = "questionnaire-card-task"
const outputTitleId = "questionnaire-card-output"

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Agent task created", {
    description: `Task: ${formData.get("task") ?? "None"} · Handoff: ${formData.get("output") ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-card",
  imports: [
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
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
        [sx]="styles.mxAutoMaxWMd"
        defaultItem="task"
        [items]="items"
        shortcuts="numbers"
        (submit)="handleSubmit($event)"
      >
        <div kuiCard>
          <fieldset
            kuiQuestionnaireItem
            [attr.aria-labelledby]="taskTitleId"
            name="task"
            required
          >
            <div kuiCardHeader>
              <div
                kuiCardTitle
                [sx]="questionnaire.title"
                kuiQuestionnaireTitle
                [id]="taskTitleId"
              >
                What should the agent work on?
              </div>
              <div
                kuiCardDescription
                [sx]="questionnaire.description"
                kuiQuestionnaireDescription
              >
                Choose the task that should be handled next.
              </div>
              <div kuiCardAction>
                <div kuiQuestionnaireProgress></div>
              </div>
            </div>
            <div kuiCardContent>
              <div kuiQuestionnaireChoices>
                <label kuiQuestionnaireChoice value="fix">
                  Fix the failing tests
                </label>
                <label kuiQuestionnaireChoice value="refactor">
                  Refactor the data layer
                </label>
                <label kuiQuestionnaireChoice value="docs">
                  Update the integration guide
                </label>
              </div>
              <p kuiQuestionnaireError></p>
            </div>
          </fieldset>

          <fieldset
            kuiQuestionnaireItem
            [attr.aria-labelledby]="outputTitleId"
            name="output"
            required
          >
            <div kuiCardHeader>
              <div
                kuiCardTitle
                [sx]="questionnaire.title"
                kuiQuestionnaireTitle
                [id]="outputTitleId"
              >
                What should the final handoff include?
              </div>
              <div
                kuiCardDescription
                [sx]="questionnaire.description"
                kuiQuestionnaireDescription
              >
                Pick the level of detail needed for review.
              </div>
              <div kuiCardAction>
                <div kuiQuestionnaireProgress></div>
              </div>
            </div>
            <div kuiCardContent>
              <div kuiQuestionnaireChoices>
                <label kuiQuestionnaireChoice value="summary"
                  >Summary only</label
                >
                <label kuiQuestionnaireChoice value="files">
                  Summary and changed files
                </label>
                <label kuiQuestionnaireChoice value="review">
                  Full review handoff
                </label>
              </div>
              <p kuiQuestionnaireError></p>
            </div>
          </fieldset>

          <div kuiCardFooter>
            <div kuiQuestionnaireActions [sx]="styles.full">
              <button kuiQuestionnairePrevious></button>
              <button kuiQuestionnaireNext>Next</button>
              <button kuiQuestionnaireSubmit>Create task</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireCard {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly taskTitleId = taskTitleId
  protected readonly outputTitleId = outputTitleId
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
  protected readonly questionnaire = questionnaire
}
