import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize, space, spacing } from "../../../core/scales"
import { radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  // `h-1.5 flex-1 rounded-full bg-muted`, `bg-primary` once answered.
  segment: css({
    height: spacing(1.5),
    flex: "1 1 0%",
    borderRadius: radius.full,
    backgroundColor: theme.muted,
  }),
  segmentDone: css({ backgroundColor: theme.primary }),
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  full: css({ width: "100%" }),
  mb2FlexGap15: css({
    marginBottom: space[2],
    display: "flex",
    gap: { "*": null, base: spacing(1.5) },
  }),
}

const items = [
  { name: "scope", required: true },
  { name: "strategy", required: true },
  { name: "tests", required: true },
  { name: "delivery", required: true },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Pull request plan ready", {
    description: `Scope: ${formData.get("scope") ?? "None"} · Commits: ${formData.get("strategy") ?? "None"} · Tests: ${formData.get("tests") ?? "None"} · Delivery: ${formData.get("delivery") ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-progress",
  imports: [
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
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
        defaultItem="scope"
        [items]="items"
        (submit)="handleSubmit($event)"
      >
        <div
          kuiQuestionnaireProgress
          #progress="kuiQuestionnaireProgress"
          [sx]="styles.full"
        >
          <div [sx]="styles.mb2FlexGap15" aria-hidden="true">
            @for (index of segments(progress.state().total); track index) {
              <span
                [sx]="[
                  styles.segment,
                  index < progress.state().current && styles.segmentDone,
                ]"
              ></span>
            }
          </div>
          <span>
            Checkpoint {{ progress.state().current }} of
            {{ progress.state().total }}
          </span>
        </div>

        <fieldset kuiQuestionnaireItem name="scope" required>
          <legend kuiQuestionnaireTitle>How large is the change?</legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="small">Small patch</label>
            <label kuiQuestionnaireChoice value="medium">
              Feature-sized change
            </label>
            <label kuiQuestionnaireChoice value="large">
              Cross-package change
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="strategy" required>
          <legend kuiQuestionnaireTitle>
            How should commits be organized?
          </legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="single">Single commit</label>
            <label kuiQuestionnaireChoice value="logical"
              >Logical commits</label
            >
            <label kuiQuestionnaireChoice value="squash">
              Squash before review
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="tests" required>
          <legend kuiQuestionnaireTitle>Which tests should run?</legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="targeted"
              >Targeted tests</label
            >
            <label kuiQuestionnaireChoice value="package">Package suite</label>
            <label kuiQuestionnaireChoice value="workspace"
              >Full workspace</label
            >
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <fieldset kuiQuestionnaireItem name="delivery" required>
          <legend kuiQuestionnaireTitle>
            How should the work be delivered?
          </legend>
          <div kuiQuestionnaireChoices>
            <label kuiQuestionnaireChoice value="patch">Patch only</label>
            <label kuiQuestionnaireChoice value="commit"
              >Committed locally</label
            >
            <label kuiQuestionnaireChoice value="branch">
              Push a review branch
            </label>
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>

        <div kuiQuestionnaireActions>
          <button kuiQuestionnairePrevious></button>
          <button kuiQuestionnaireNext>Next</button>
          <button kuiQuestionnaireSubmit>Finish plan</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireProgressExample {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
  /** A segment per item. */
  protected readonly segments = (total: number) =>
    Array.from({ length: total }, (_, index) => index)
}
