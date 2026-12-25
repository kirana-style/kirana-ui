import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize, fontSize, lineHeight } from "../../../core/scales"
import { theme } from "../../../core/tokens"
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
  relativeMxAutoFlexHFullW: css({
    position: "relative",
    marginInline: "auto",
    display: "flex",
    height: "100%",
    width: "100%",
    maxWidth: containerSize.md,
    flexDirection: "column",
  }),
  absoluteEnd0Top0TextSmTe: css({
    position: "absolute",
    insetInlineEnd: "0",
    top: "0",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  mtAuto: css({ marginTop: "auto" }),
}

const items = [
  { name: "scope", required: true },
  { name: "checks", required: true },
  { name: "output", required: true },
] as const

const itemLabels: Record<string, string> = {
  scope: "Change scope",
  checks: "Verification",
  output: "Final output",
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Agent workflow configured", {
    description: `Scope: ${formData.get("scope") ?? "None"} · Verification: ${formData.get("checks") ?? "None"} · Output: ${formData.get("output") ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-controlled",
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
      <div [sx]="styles.relativeMxAutoFlexHFullW">
        <p [sx]="styles.absoluteEnd0Top0TextSmTe" role="status">
          Current checkpoint: {{ itemLabels[item() ?? ""] }}
        </p>

        <form
          kuiQuestionnaire
          [(item)]="item"
          [sx]="styles.mtAuto"
          [items]="items"
          (submit)="handleSubmit($event)"
        >
          <div kuiQuestionnaireProgress></div>

          <fieldset kuiQuestionnaireItem name="scope" required>
            <legend kuiQuestionnaireTitle>What may the agent change?</legend>
            <p kuiQuestionnaireDescription>
              The host stores the active checkpoint while Questionnaire
              navigates.
            </p>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="component">
                Only the target component
              </label>
              <label kuiQuestionnaireChoice value="tests">
                Component and related tests
              </label>
              <label kuiQuestionnaireChoice value="feature">
                The complete feature area
              </label>
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>

          <fieldset kuiQuestionnaireItem name="checks" required>
            <legend kuiQuestionnaireTitle>
              Which verification level should it use?
            </legend>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="targeted"
                >Targeted tests</label
              >
              <label kuiQuestionnaireChoice value="package">
                Package tests and typecheck
              </label>
              <label kuiQuestionnaireChoice value="full">
                Full workspace verification
              </label>
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>

          <fieldset kuiQuestionnaireItem name="output" required>
            <legend kuiQuestionnaireTitle>
              What should the agent return when finished?
            </legend>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="summary"
                >Concise summary</label
              >
              <label kuiQuestionnaireChoice value="diff">
                Summary with changed files
              </label>
              <label kuiQuestionnaireChoice value="handoff">
                Detailed implementation handoff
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
    </div>
  `,
})
export default class QuestionnaireControlled {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly itemLabels = itemLabels
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
  protected readonly item = signal<string | undefined>("scope")
}
