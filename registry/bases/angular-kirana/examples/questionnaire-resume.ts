import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import { Button } from "../ui/button"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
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

const items = [
  { name: "change", required: true },
  { name: "verification", required: true },
  { name: "notes" },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)
  const answers = {
    change: formData.get("change"),
    verification: formData.getAll("verification"),
    notes: formData.get("notes"),
  }

  toast("Draft updated", {
    description: `Migration: ${answers.change ?? "None"} · Verification: ${answers.verification.join(", ") || "None"} · Notes: ${answers.notes || "None"}`,
  })
}

@Component({
  selector: "questionnaire-resume",
  imports: [
    Button,
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireInput,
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
        defaultItem="verification"
        [items]="items"
        (reset)="toast('Saved answers restored')"
        (submit)="handleSubmit($event)"
      >
        <div kuiQuestionnaireProgress></div>

        <fieldset kuiQuestionnaireItem name="change" required>
          <legend kuiQuestionnaireTitle>What kind of migration is this?</legend>
          <p kuiQuestionnaireDescription>
            This answer was saved during the previous session.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="incremental" defaultChecked>
              Incremental migration
            </label>
            <label kuiQuestionnaireChoice value="cutover">Single cutover</label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="verification" multiple required>
          <legend kuiQuestionnaireTitle>
            How should the migration be verified?
          </legend>
          <p kuiQuestionnaireDescription>
            These checks were selected during the previous session.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="tests" defaultChecked>
              Run migration tests
            </label>
            <label kuiQuestionnaireChoice value="typecheck" defaultChecked>
              Run the typecheck
            </label>
            <label kuiQuestionnaireChoice value="manual">
              Perform a manual smoke test
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="notes">
          <legend kuiQuestionnaireTitle>
            Anything else the agent should remember?
          </legend>
          <p kuiQuestionnaireDescription>This note was saved with the draft.</p>
          <div
            kuiQuestionnaireInput
            aria-label="Saved migration note"
            defaultValue="Keep the existing public API stable."
          ></div>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiButton type="reset" variant="outline">
            Reset changes
          </button>
          <button kuiQuestionnairePrevious></button>
          <button kuiQuestionnaireNext>Next</button>
          <button kuiQuestionnaireSubmit>Update draft</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireResume {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
  protected readonly toast = toast
}
