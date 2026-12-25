import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
}

const items = [
  {
    choices: [
      { value: "source" },
      { value: "tests" },
      { value: "docs" },
      { value: "history" },
    ],
    name: "context",
    required: true,
  },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const context = new FormData(event.currentTarget as HTMLFormElement).getAll(
    "context"
  )

  toast("Context selected", {
    description: `Context: ${context.join(", ") || "None"}`,
  })
}

@Component({
  selector: "questionnaire-multiple",
  imports: [
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireSubmit,
    QuestionnaireTitle,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <form
        kuiQuestionnaire
        [sx]="styles.mxAutoMaxWMd"
        [items]="items"
        shortcuts="letters"
        (submit)="handleSubmit($event)"
      >
        <fieldset kuiQuestionnaireItem name="context" multiple required>
          <legend kuiQuestionnaireTitle>
            What context should the agent inspect?
          </legend>
          <p kuiQuestionnaireDescription>
            Select every source that may affect the implementation.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="source">
              Relevant source files
            </label>
            <label kuiQuestionnaireChoice value="tests">Existing tests</label>
            <label kuiQuestionnaireChoice value="docs">
              Architecture documentation
            </label>
            <label kuiQuestionnaireChoice value="history">
              Recent commit history
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnaireSubmit>Share context</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireMultiple {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
}
