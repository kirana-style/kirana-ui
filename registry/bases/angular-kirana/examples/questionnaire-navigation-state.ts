import { Component, computed, signal } from "@angular/core"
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
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  dataStatusUnansweredOpac: css({
    opacity: { '[data-status="unanswered"]': 0.5 },
  }),
}

const items = [
  { name: "permission", required: true },
  { name: "verification", required: true },
] as const

type ItemName = "permission" | "verification"

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Permissions saved", {
    description: `Permission: ${formData.get("permission") ?? "None"} · Verification: ${formData.get("verification") ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-navigation-state",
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
        [item]="item()"
        [items]="items"
        (itemChange)="setItem($event)"
        (submit)="handleSubmit($event)"
      >
        <div kuiQuestionnaireProgress></div>

        <fieldset
          kuiQuestionnaireItem
          name="permission"
          required
          (statusChange)="setStatus('permission', $event)"
        >
          <legend kuiQuestionnaireTitle>What may the agent modify?</legend>
          <p kuiQuestionnaireDescription>
            Next is intentionally disabled until an answer is selected.
          </p>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="files">Project files</label>
            <label kuiQuestionnaireChoice value="tests">
              Project files and tests
            </label>
            <label kuiQuestionnaireChoice value="config">
              Files, tests, and configuration
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset
          kuiQuestionnaireItem
          name="verification"
          required
          (statusChange)="setStatus('verification', $event)"
        >
          <legend kuiQuestionnaireTitle>
            What must pass before completion?
          </legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="tests">Tests</label>
            <label kuiQuestionnaireChoice value="types">Tests and types</label>
            <label kuiQuestionnaireChoice value="all">
              Tests, types, and visual QA
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnairePrevious></button>
          <button
            kuiQuestionnaireNext
            [sx]="styles.dataStatusUnansweredOpac"
            [disabled]="unanswered()"
            variant="secondary"
          >
            Next
          </button>
          <button kuiQuestionnaireSubmit [disabled]="unanswered()">
            Save permissions
          </button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireNavigationState {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
  protected readonly item = signal<ItemName>("permission")
  readonly #statuses = signal<Record<ItemName, QuestionnaireItemStatus>>({
    permission: "unanswered",
    verification: "unanswered",
  })
  protected readonly unanswered = computed(
    () => this.#statuses()[this.item()] === "unanswered"
  )

  protected setItem(next: string | undefined) {
    if (next) this.item.set(next as ItemName)
  }

  protected setStatus(name: ItemName, status: QuestionnaireItemStatus) {
    this.#statuses.update((current) => ({ ...current, [name]: status }))
  }
}
