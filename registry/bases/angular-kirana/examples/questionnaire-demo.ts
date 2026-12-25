import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize, fontWeight } from "../../../core/scales"
import { theme } from "../../../core/tokens"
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
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "../ui/questionnaire"

const styles = {
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  medium: css({ fontWeight: fontWeight.medium }),
  textMutedForeground: css({ color: theme.mutedForeground }),
}

const questionnaireItems = [
  {
    choices: [
      {
        description: "Show what the agent ran and what came back.",
        label: "Tool call timeline",
        value: "tool-calls",
      },
      {
        description: "Ask before sensitive or destructive actions.",
        label: "Approval checkpoints",
        value: "approvals",
      },
      {
        description: "Make delegated work and results easier to follow.",
        label: "Sub-agent handoffs",
        value: "handoffs",
      },
    ],
    description: "Choose a direction or describe another task.",
    input: {
      label: "Another agent feature",
      placeholder: "Describe another feature…",
    },
    name: "direction",
    required: true,
    title: "What should the agent build next?",
  },
  {
    choices: [
      { label: "Progress", value: "progress" },
      { label: "Decisions", value: "decisions" },
      { label: "Risks", value: "risks" },
      { label: "Next step", value: "next-step" },
    ],
    description: "Select all that apply, or skip this question.",
    multiple: true,
    name: "signals",
    required: false,
    title: "What should every progress update include?",
  },
  {
    choices: [
      { label: "Start now", value: "now" },
      { label: "Next development cycle", value: "next-cycle" },
      { label: "Add it to the backlog", value: "backlog" },
    ],
    description: "Choose when the agent should begin the work.",
    name: "timing",
    required: true,
    title: "When should work begin?",
  },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)
  const answers = {
    direction: formData.get("direction"),
    signals: formData.getAll("signals"),
    timing: formData.get("timing"),
  }

  toast("Agent plan saved", {
    description: `Direction: ${answers.direction ?? "None"} · Progress signals: ${answers.signals.join(", ") || "None"} · Timing: ${answers.timing ?? "None"}`,
  })
}

@Component({
  selector: "questionnaire-demo",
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
        defaultItem="direction"
        [items]="questionnaireItems"
        shortcuts="letters"
        (submit)="handleSubmit($event)"
      >
        <div kuiQuestionnaireProgress></div>
        @for (question of questionnaireItems; track question.name) {
          <fieldset
            kuiQuestionnaireItem
            [multiple]="'multiple' in question && question.multiple"
            [name]="question.name"
            [required]="question.required"
          >
            <legend kuiQuestionnaireTitle>{{ question.title }}</legend>
            <p kuiQuestionnaireDescription>{{ question.description }}</p>
            <div kuiQuestionnaireChoices>
              @for (choice of question.choices; track choice.value) {
                <label kuiQuestionnaireChoice [value]="choice.value">
                  <span [sx]="styles.medium">{{ choice.label }}</span>
                  @if ("description" in choice) {
                    <span [sx]="styles.textMutedForeground">
                      {{ choice.description }}
                    </span>
                  }
                </label>
              }
              @if ("input" in question) {
                <div
                  kuiQuestionnaireInput
                  [aria-label]="question.input.label"
                  [placeholder]="question.input.placeholder"
                ></div>
              }
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>
        }
        <div kuiQuestionnaireActions>
          <button kuiQuestionnairePrevious></button>
          <button kuiQuestionnaireSkip></button>
          <button kuiQuestionnaireNext>Next</button>
          <button kuiQuestionnaireSubmit>Save plan</button>
        </div>
      </form>
    </div>
  `,
})
export default class QuestionnaireDemo {
  protected readonly styles = styles
  protected readonly questionnaireItems = questionnaireItems
  protected readonly handleSubmit = handleSubmit
  protected readonly page = page
}
