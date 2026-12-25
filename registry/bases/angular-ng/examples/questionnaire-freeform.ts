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
  QuestionnaireInput,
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
      { value: "incremental" },
      { value: "module" },
      { value: "rewrite" },
    ],
    name: "approach",
    required: true,
  },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const approach = new FormData(event.currentTarget as HTMLFormElement).get(
    "approach"
  )

  toast("Approach selected", {
    description: `Approach: ${approach ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-freeform",
  imports: [
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireInput,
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
        <fieldset kuiQuestionnaireItem name="approach" required>
          <legend kuiQuestionnaireTitle>
            How should the agent approach this refactor?
          </legend>
          <p kuiQuestionnaireDescription>
            Choose a strategy or write a more specific instruction.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="incremental">
              Make the smallest safe change
            </label>
            <label kuiQuestionnaireChoice value="module">
              Refactor one module at a time
            </label>
            <label kuiQuestionnaireChoice value="rewrite">
              Replace the implementation completely
            </label>
            <div
              kuiQuestionnaireInput
              aria-label="Another refactoring approach"
              placeholder="Describe another approach…"
            ></div>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnaireSubmit>Use this approach</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireFreeform {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
}
