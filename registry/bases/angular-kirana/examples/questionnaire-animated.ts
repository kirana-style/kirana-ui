import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, keyframes } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize, space } from "../../../core/scales"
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

/** `animate-in fade-in-0 slide-in-from-bottom-2 duration-300`, as an item becomes the active one. */
const enter = keyframes({
  from: { opacity: 0, translate: `0 ${space[2]}` },
})

const styles = {
  entering: css({
    animationName: {
      "[data-active]": enter,
      "@media (prefers-reduced-motion: reduce)": "none",
    },
    animationDuration: "300ms",
    animationTimingFunction: "ease",
  }),
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
}

const items = [
  { name: "task", required: true },
  { name: "review", required: true },
  { name: "delivery", required: true },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Agent workflow saved", {
    description: `Task: ${formData.get("task") ?? "None"} · Review: ${formData.get("review") ?? "None"} · Delivery: ${formData.get("delivery") ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-animated",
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
        defaultItem="task"
        [items]="items"
        (submit)="handleSubmit($event)"
      >
        <div kuiQuestionnaireProgress></div>

        <fieldset
          kuiQuestionnaireItem
          [sx]="styles.entering"
          name="task"
          required
        >
          <legend kuiQuestionnaireTitle>What should the agent do?</legend>
          <p kuiQuestionnaireDescription>Choose the task for this run.</p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="implement">
              Implement the requested change
            </label>
            <label kuiQuestionnaireChoice value="debug">
              Debug the current behavior
            </label>
            <label kuiQuestionnaireChoice value="review">
              Review the implementation
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset
          kuiQuestionnaireItem
          [sx]="styles.entering"
          name="review"
          required
        >
          <legend kuiQuestionnaireTitle>
            How should the work be reviewed?
          </legend>
          <p kuiQuestionnaireDescription>Select the verification depth.</p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="targeted"
              >Targeted checks</label
            >
            <label kuiQuestionnaireChoice value="complete">
              Complete test suite
            </label>
            <label kuiQuestionnaireChoice value="manual">
              Tests and manual QA
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset
          kuiQuestionnaireItem
          [sx]="styles.entering"
          name="delivery"
          required
        >
          <legend kuiQuestionnaireTitle>
            How should the result be delivered?
          </legend>
          <p kuiQuestionnaireDescription>Choose the final handoff format.</p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="summary"
              >Concise summary</label
            >
            <label kuiQuestionnaireChoice value="diff">
              Summary and changed files
            </label>
            <label kuiQuestionnaireChoice value="handoff">
              Detailed review handoff
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnairePrevious></button>
          <button kuiQuestionnaireNext>Next</button>
          <button kuiQuestionnaireSubmit>Save workflow</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireAnimated {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
}
