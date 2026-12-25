import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import {
  breakpoint,
  containerSize,
  fontWeight,
  letterSpacing,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { questionnaire } from "../../../styles/questionnaire.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "../ui/button"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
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
import { Example, ExampleWrapper } from "../components/example"

const styles = {
  // `md:col-span-2`, on an example's container.
  colSpan2: css({ gridColumn: { [breakpoint.md]: "span 2 / span 2" } }),
  mxAutoMaxWLg: css({ marginInline: "auto", maxWidth: containerSize.lg }),
  medium: css({ fontWeight: fontWeight.medium }),
  itemsCenterJustifyCenter: css({
    alignItems: "center",
    justifyContent: "center",
  }),
  fontSemiboldTrackingWide: css({
    fontWeight: fontWeight.semibold,
    letterSpacing: { "*": null, base: letterSpacing.widest },
    color: theme.foreground,
    textTransform: "uppercase",
  }),
  mxAutoWFullMaxWLg: css({
    marginInline: "auto",
    width: { "*": null, base: "100%" },
    maxWidth: containerSize.lg,
  }),
  full: css({ width: "100%" }),
}

const questionnaireItems = [
  {
    choices: [
      { value: "delegation" },
      { value: "questions" },
      { value: "both" },
    ],
    name: "direction",
    required: true,
  },
  {
    choices: [
      { value: "progress" },
      { value: "decisions" },
      { value: "risks" },
    ],
    name: "signals",
  },
  {
    choices: [{ value: "week" }, { value: "cycle" }, { value: "later" }],
    name: "timing",
    required: true,
  },
] as const

const taskItems = [
  {
    choices: [
      { value: "inspect" },
      { value: "implement" },
      { value: "review" },
    ],
    name: "task",
    required: true,
  },
] as const

const planItems = [
  {
    choices: [
      { value: "plus" },
      { value: "pro" },
      { value: "enterprise", disabled: true },
    ],
    name: "plan",
    required: true,
  },
] as const

const directionTitleId = "questionnaire-example-direction"
const signalsTitleId = "questionnaire-example-signals"
const timingTitleId = "questionnaire-example-timing"

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)
  const values = {
    direction: formData.get("direction"),
    signals: formData.getAll("signals"),
    timing: formData.get("timing"),
  }

  toast("Questionnaire submitted", {
    description: `Direction: ${values.direction ?? "None"} · Progress signals: ${values.signals.join(", ") || "None"} · Timing: ${values.timing ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-example",
  imports: [
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    Example,
    ExampleWrapper,
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoiceDescription,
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
    <div kuiExampleWrapper>
      <div kuiExample title="Standalone" [containerSx]="styles.colSpan2">
        <form
          kuiQuestionnaire
          [sx]="styles.mxAutoMaxWLg"
          defaultItem="direction"
          [items]="questionnaireItems"
          shortcuts="letters"
          (submit)="handleSubmit($event)"
        >
          <div kuiQuestionnaireProgress></div>
          <fieldset kuiQuestionnaireItem name="direction" required>
            <legend kuiQuestionnaireTitle>
              What should we prototype next?
            </legend>
            <p kuiQuestionnaireDescription>
              Choose one direction or write another answer.
            </p>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="delegation">
                <span [sx]="styles.medium">Sub-agent delegation</span>
                <span kuiQuestionnaireChoiceDescription>
                  Show when work is delegated and what comes back.
                </span>
              </label>
              <label kuiQuestionnaireChoice value="questions">
                <span [sx]="styles.medium">Question prompts</span>
                <span kuiQuestionnaireChoiceDescription>
                  Show choices while the agent waits for input.
                </span>
              </label>
              <label kuiQuestionnaireChoice value="both">
                <span [sx]="styles.medium">Both together</span>
                <span kuiQuestionnaireChoiceDescription>
                  Explore one unified interaction pattern.
                </span>
              </label>
              <div
                kuiQuestionnaireInput
                aria-label="Another direction"
                placeholder="Type another direction…"
              ></div>
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>
          <fieldset kuiQuestionnaireItem name="signals" multiple>
            <legend kuiQuestionnaireTitle>
              What should every progress update include?
            </legend>
            <p kuiQuestionnaireDescription>
              Select all that apply, or skip this question.
            </p>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="progress">Progress</label>
              <label kuiQuestionnaireChoice value="decisions">Decisions</label>
              <label kuiQuestionnaireChoice value="risks">Risks</label>
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>
          <fieldset kuiQuestionnaireItem name="timing" required>
            <legend kuiQuestionnaireTitle>
              When should this be revisited?
            </legend>
            <p kuiQuestionnaireDescription>
              Choose when this should be revisited.
            </p>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="week">This week</label>
              <label kuiQuestionnaireChoice value="cycle">Next cycle</label>
              <label kuiQuestionnaireChoice value="later">Revisit later</label>
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>
          <div kuiQuestionnaireActions [sx]="styles.full">
            <button kuiQuestionnairePrevious></button>
            <button kuiQuestionnaireSkip></button>
            <button kuiQuestionnaireNext>Next</button>
            <button kuiQuestionnaireSubmit>Save answers</button>
          </div>
        </form>
      </div>

      <div kuiExample title="Card" [containerSx]="styles.colSpan2">
        <form
          kuiQuestionnaire
          defaultItem="direction"
          [items]="questionnaireItems"
          shortcuts="numbers"
          (submit)="handleSubmit($event)"
        >
          <fieldset
            kuiQuestionnaireItem
            [attr.aria-labelledby]="directionTitleId"
            name="direction"
            required
          >
            <div kuiCard [sx]="styles.mxAutoWFullMaxWLg">
              <div kuiCardHeader>
                <div
                  kuiCardTitle
                  [sx]="questionnaire.title"
                  kuiQuestionnaireTitle
                  [id]="directionTitleId"
                >
                  What should we prototype next?
                </div>
                <div
                  kuiCardDescription
                  [sx]="questionnaire.description"
                  kuiQuestionnaireDescription
                >
                  Choose one direction or write another answer.
                </div>
                <div kuiCardAction>
                  <div kuiQuestionnaireProgress></div>
                </div>
              </div>
              <div kuiCardContent>
                <div kuiQuestionnaireChoices>
                  <label kuiQuestionnaireChoice value="delegation">
                    <span [sx]="styles.medium">Sub-agent delegation</span>
                    <span kuiQuestionnaireChoiceDescription>
                      Show when work is delegated and what comes back.
                    </span>
                  </label>
                  <label kuiQuestionnaireChoice value="questions">
                    <span [sx]="styles.medium">Question prompts</span>
                    <span kuiQuestionnaireChoiceDescription>
                      Show choices while the agent waits for input.
                    </span>
                  </label>
                  <label kuiQuestionnaireChoice value="both">
                    <span [sx]="styles.medium">Both together</span>
                    <span kuiQuestionnaireChoiceDescription>
                      Explore one unified interaction pattern.
                    </span>
                  </label>
                  <div
                    kuiQuestionnaireInput
                    aria-label="Another direction"
                    placeholder="Type another direction…"
                  ></div>
                </div>
                <p kuiQuestionnaireError></p>
              </div>
              <div kuiCardFooter>
                <div kuiQuestionnaireActions [sx]="styles.full">
                  <button kuiQuestionnairePrevious></button>
                  <button kuiQuestionnaireSkip></button>
                  <button kuiQuestionnaireNext>Next</button>
                  <button kuiQuestionnaireSubmit>Save answers</button>
                </div>
              </div>
            </div>
          </fieldset>
          <fieldset
            kuiQuestionnaireItem
            [attr.aria-labelledby]="signalsTitleId"
            name="signals"
            multiple
          >
            <div kuiCard [sx]="styles.mxAutoWFullMaxWLg">
              <div kuiCardHeader>
                <div
                  kuiCardTitle
                  [sx]="questionnaire.title"
                  kuiQuestionnaireTitle
                  [id]="signalsTitleId"
                >
                  What should every progress update include?
                </div>
                <div
                  kuiCardDescription
                  [sx]="questionnaire.description"
                  kuiQuestionnaireDescription
                >
                  Select all that apply, or skip this question.
                </div>
                <div kuiCardAction>
                  <div kuiQuestionnaireProgress></div>
                </div>
              </div>
              <div kuiCardContent>
                <div kuiQuestionnaireChoices>
                  <label kuiQuestionnaireChoice value="progress"
                    >Progress</label
                  >
                  <label kuiQuestionnaireChoice value="decisions"
                    >Decisions</label
                  >
                  <label kuiQuestionnaireChoice value="risks">Risks</label>
                </div>
                <p kuiQuestionnaireError></p>
              </div>
              <div kuiCardFooter>
                <div kuiQuestionnaireActions [sx]="styles.full">
                  <button kuiQuestionnairePrevious></button>
                  <button kuiQuestionnaireSkip></button>
                  <button kuiQuestionnaireNext>Next</button>
                  <button kuiQuestionnaireSubmit>Save answers</button>
                </div>
              </div>
            </div>
          </fieldset>
          <fieldset
            kuiQuestionnaireItem
            [attr.aria-labelledby]="timingTitleId"
            name="timing"
            required
          >
            <div kuiCard [sx]="styles.mxAutoWFullMaxWLg">
              <div kuiCardHeader>
                <div
                  kuiCardTitle
                  [sx]="questionnaire.title"
                  kuiQuestionnaireTitle
                  [id]="timingTitleId"
                >
                  When should this be revisited?
                </div>
                <div
                  kuiCardDescription
                  [sx]="questionnaire.description"
                  kuiQuestionnaireDescription
                >
                  Choose when this should be revisited.
                </div>
                <div kuiCardAction>
                  <div kuiQuestionnaireProgress></div>
                </div>
              </div>
              <div kuiCardContent>
                <div kuiQuestionnaireChoices>
                  <label kuiQuestionnaireChoice value="week">This week</label>
                  <label kuiQuestionnaireChoice value="cycle">Next cycle</label>
                  <label kuiQuestionnaireChoice value="later"
                    >Revisit later</label
                  >
                </div>
                <p kuiQuestionnaireError></p>
              </div>
              <div kuiCardFooter>
                <div kuiQuestionnaireActions [sx]="styles.full">
                  <button kuiQuestionnairePrevious></button>
                  <button kuiQuestionnaireSkip></button>
                  <button kuiQuestionnaireNext>Next</button>
                  <button kuiQuestionnaireSubmit>Save answers</button>
                </div>
              </div>
            </div>
          </fieldset>
        </form>
      </div>

      <div
        kuiExample
        title="Dialog"
        [sx]="styles.itemsCenterJustifyCenter"
        [containerSx]="styles.colSpan2"
      >
        <ng-container kuiDialog>
          <button kuiButton kuiDialogTrigger variant="outline">
            Open questionnaire
          </button>
          <div kuiDialogContent>
            <form
              kuiQuestionnaire
              defaultItem="direction"
              [items]="questionnaireItems"
              (submit)="handleSubmit($event)"
            >
              <div kuiDialogHeader>
                <h2 kuiDialogTitle [sx]="visuallyHidden">
                  Plan an agent interface
                </h2>
                <p kuiDialogDescription [sx]="visuallyHidden">
                  Answer three questions to shape the next prototype.
                </p>
                <span
                  kuiQuestionnaireProgress
                  #progress="kuiQuestionnaireProgress"
                  [sx]="styles.fontSemiboldTrackingWide"
                >
                  Question {{ progress.state().current }} of
                  {{ progress.state().total }}
                </span>
              </div>
              <fieldset kuiQuestionnaireItem name="direction" required>
                <legend kuiQuestionnaireTitle>
                  What should we prototype next?
                </legend>
                <p kuiQuestionnaireDescription>
                  Choose one direction or write another answer.
                </p>
                <div kuiQuestionnaireChoices>
                  <label kuiQuestionnaireChoice value="delegation">
                    <span [sx]="styles.medium">Sub-agent delegation</span>
                    <span kuiQuestionnaireChoiceDescription>
                      Show when work is delegated and what comes back.
                    </span>
                  </label>
                  <label kuiQuestionnaireChoice value="questions">
                    <span [sx]="styles.medium">Question prompts</span>
                    <span kuiQuestionnaireChoiceDescription>
                      Show choices while the agent waits for input.
                    </span>
                  </label>
                  <label kuiQuestionnaireChoice value="both">
                    <span [sx]="styles.medium">Both together</span>
                    <span kuiQuestionnaireChoiceDescription>
                      Explore one unified interaction pattern.
                    </span>
                  </label>
                  <div
                    kuiQuestionnaireInput
                    aria-label="Another direction"
                    placeholder="Type another direction…"
                  ></div>
                </div>
                <p kuiQuestionnaireError></p>
              </fieldset>
              <fieldset kuiQuestionnaireItem name="signals" multiple>
                <legend kuiQuestionnaireTitle>
                  What should every progress update include?
                </legend>
                <p kuiQuestionnaireDescription>
                  Select all that apply, or skip this question.
                </p>
                <div kuiQuestionnaireChoices>
                  <label kuiQuestionnaireChoice value="progress"
                    >Progress</label
                  >
                  <label kuiQuestionnaireChoice value="decisions"
                    >Decisions</label
                  >
                  <label kuiQuestionnaireChoice value="risks">Risks</label>
                </div>
                <p kuiQuestionnaireError></p>
              </fieldset>
              <fieldset kuiQuestionnaireItem name="timing" required>
                <legend kuiQuestionnaireTitle>
                  When should this be revisited?
                </legend>
                <p kuiQuestionnaireDescription>
                  Choose when this should be revisited.
                </p>
                <div kuiQuestionnaireChoices>
                  <label kuiQuestionnaireChoice value="week">This week</label>
                  <label kuiQuestionnaireChoice value="cycle">Next cycle</label>
                  <label kuiQuestionnaireChoice value="later"
                    >Revisit later</label
                  >
                </div>
                <p kuiQuestionnaireError></p>
              </fieldset>
              <div kuiDialogFooter>
                <div kuiQuestionnaireActions [sx]="styles.full">
                  <button kuiQuestionnairePrevious></button>
                  <button kuiQuestionnaireSkip></button>
                  <button kuiQuestionnaireNext>Next</button>
                  <button kuiQuestionnaireSubmit>Save answers</button>
                </div>
              </div>
            </form>
          </div>
        </ng-container>
      </div>

      <div kuiExample title="No description" [containerSx]="styles.colSpan2">
        <form
          kuiQuestionnaire
          [sx]="styles.mxAutoMaxWLg"
          defaultItem="task"
          [items]="taskItems"
          shortcuts="letters"
          (submit)="handleSubmit($event)"
        >
          <div kuiQuestionnaireProgress></div>
          <fieldset kuiQuestionnaireItem name="task" required>
            <legend kuiQuestionnaireTitle>
              What should the agent do next?
            </legend>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="inspect">
                Inspect the codebase
              </label>
              <label kuiQuestionnaireChoice value="implement">
                Implement the change
              </label>
              <label kuiQuestionnaireChoice value="review"
                >Review the result</label
              >
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>
          <div kuiQuestionnaireActions [sx]="styles.full">
            <button kuiQuestionnairePrevious></button>
            <button kuiQuestionnaireSkip></button>
            <button kuiQuestionnaireNext>Next</button>
            <button kuiQuestionnaireSubmit>Save answers</button>
          </div>
        </form>
      </div>

      <div kuiExample title="Disabled" [containerSx]="styles.colSpan2">
        <form
          kuiQuestionnaire
          [sx]="styles.mxAutoMaxWLg"
          defaultItem="plan"
          [items]="planItems"
          (submit)="handleSubmit($event)"
        >
          <fieldset kuiQuestionnaireItem name="plan" required>
            <legend kuiQuestionnaireTitle>Choose a plan</legend>
            <p kuiQuestionnaireDescription>
              Enterprise is not available on your account.
            </p>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="plus">
                <span [sx]="styles.medium">Plus</span>
                <span kuiQuestionnaireChoiceDescription>
                  For individuals and small teams
                </span>
              </label>
              <label kuiQuestionnaireChoice value="pro">
                <span [sx]="styles.medium">Pro</span>
                <span kuiQuestionnaireChoiceDescription>
                  For growing businesses
                </span>
              </label>
              <label kuiQuestionnaireChoice value="enterprise" disabled>
                <span [sx]="styles.medium">Enterprise</span>
                <span kuiQuestionnaireChoiceDescription>
                  For large teams and enterprises
                </span>
              </label>
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>
          <div kuiQuestionnaireActions [sx]="styles.full">
            <button kuiQuestionnairePrevious></button>
            <button kuiQuestionnaireSkip></button>
            <button kuiQuestionnaireNext>Next</button>
            <button kuiQuestionnaireSubmit>Save answers</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export default class QuestionnaireExample {
  protected readonly styles = styles
  protected readonly questionnaireItems = questionnaireItems
  protected readonly taskItems = taskItems
  protected readonly planItems = planItems
  protected readonly directionTitleId = directionTitleId
  protected readonly signalsTitleId = signalsTitleId
  protected readonly timingTitleId = timingTitleId
  protected readonly handleSubmit = handleSubmit
  protected readonly questionnaire = questionnaire
  protected readonly visuallyHidden = visuallyHidden
}
