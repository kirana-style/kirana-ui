import { Component, computed, signal } from "@angular/core"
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
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Execution plan saved", {
    description: `Runtime: ${formData.get("runtime") ?? "None"} · Environment: ${formData.get("environment") ?? "Not applicable"} · Approval: ${formData.get("approval") ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-conditional",
  imports: [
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
        defaultItem="runtime"
        [items]="items()"
        (submit)="handleSubmit($event)"
      >
        <div kuiQuestionnaireProgress></div>

        <fieldset kuiQuestionnaireItem name="runtime" required>
          <legend kuiQuestionnaireTitle>Where should the agent run?</legend>
          <p kuiQuestionnaireDescription>
            Cloud runs add an environment question to this flow.
          </p>
          <div kuiQuestionnaireChoices>
            <label
              kuiQuestionnaireChoice
              [checked]="runtime() === 'local'"
              value="local"
              (change)="runtime.set('local')"
            >
              Local workspace
            </label>
            <label
              kuiQuestionnaireChoice
              [checked]="runtime() === 'cloud'"
              value="cloud"
              (change)="runtime.set('cloud')"
            >
              Cloud workspace
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset
          kuiQuestionnaireItem
          [disabled]="runtime() !== 'cloud'"
          name="environment"
          required
        >
          <legend kuiQuestionnaireTitle>
            Which cloud environment should it use?
          </legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="preview">Preview</label>
            <label kuiQuestionnaireChoice value="staging">Staging</label>
            <label kuiQuestionnaireChoice value="isolated">
              Isolated sandbox
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="approval" required>
          <legend kuiQuestionnaireTitle>
            When should the agent request approval?
          </legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="writes">
              Before writing files
            </label>
            <label kuiQuestionnaireChoice value="commands">
              Before running commands
            </label>
            <label kuiQuestionnaireChoice value="sensitive">
              Only for sensitive actions
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnairePrevious></button>
          <button kuiQuestionnaireNext>Next</button>
          <button kuiQuestionnaireSubmit>Save execution plan</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireConditional {
  protected readonly styles = styles
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
  protected readonly runtime = signal("local")
  protected readonly items = computed(() => [
    { name: "runtime", required: true },
    {
      disabled: this.runtime() !== "cloud",
      name: "environment",
      required: true,
    },
    { name: "approval", required: true },
  ])
}
