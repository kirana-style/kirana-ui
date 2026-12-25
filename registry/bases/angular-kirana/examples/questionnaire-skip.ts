import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import type { QuestionnaireItemStatus } from "../ui/questionnaire"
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
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
}

const items = [
  { name: "task", required: true },
  { name: "constraints" },
  { name: "review", required: true },
] as const

@Component({
  selector: "questionnaire-skip",
  imports: [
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
    QuestionnaireSkip,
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
        (submit)="handleSubmit($event)"
      >
        <div kuiQuestionnaireProgress></div>

        <fieldset kuiQuestionnaireItem name="task" required>
          <legend kuiQuestionnaireTitle>What kind of change is this?</legend>
          <p kuiQuestionnaireDescription>
            Choose the category that best describes the work.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="feature">New feature</label>
            <label kuiQuestionnaireChoice value="fix">Bug fix</label>
            <label kuiQuestionnaireChoice value="refactor">Refactor</label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset
          kuiQuestionnaireItem
          name="constraints"
          (statusChange)="constraintStatus.set($event)"
        >
          <legend kuiQuestionnaireTitle>
            Are there any implementation constraints?
          </legend>
          <p kuiQuestionnaireDescription>
            Answer if needed, or intentionally skip this question.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="no-dependencies">
              Do not add dependencies
            </label>
            <label kuiQuestionnaireChoice value="no-migrations">
              Do not change the database
            </label>
            <label kuiQuestionnaireChoice value="preserve-api">
              Preserve the public API
            </label>
            <div
              kuiQuestionnaireInput
              aria-label="Another implementation constraint"
              placeholder="Describe another constraint…"
            ></div>
          </div>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="review" required>
          <legend kuiQuestionnaireTitle>
            How should the work be reviewed?
          </legend>
          <p kuiQuestionnaireDescription>
            Choose the checks the agent should complete before handoff.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="tests"
              >Run the test suite</label
            >
            <label kuiQuestionnaireChoice value="diff"
              >Review the final diff</label
            >
            <label kuiQuestionnaireChoice value="both"
              >Tests and diff review</label
            >
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnairePrevious></button>
          <button kuiQuestionnaireSkip></button>
          <button kuiQuestionnaireNext>Next</button>
          <button kuiQuestionnaireSubmit>Submit brief</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireSkipExample {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly page = page
  protected readonly constraintStatus =
    signal<QuestionnaireItemStatus>("unanswered")

  protected handleSubmit(event: SubmitEvent) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget as HTMLFormElement)
    const answers = {
      task: formData.get("task"),
      constraints: formData.get("constraints"),
      constraintStatus: this.constraintStatus(),
      review: formData.get("review"),
    }

    toast("Agent brief submitted", {
      description: `Task: ${answers.task ?? "None"} · Constraints: ${
        answers.constraintStatus === "skipped"
          ? "Skipped"
          : (answers.constraints ?? "None")
      } · Review: ${answers.review ?? "None"}`,
    })
  }
}
