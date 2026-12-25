import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { toast } from "ngx-sonner"
import { page } from "../../../styles/page.styles"
import { Button } from "../ui/button"
import {
  Dialog,
  DialogClose,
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

const items = [
  { name: "scope", required: true },
  { name: "tests", required: true },
] as const

@Component({
  selector: "questionnaire-dialog",
  imports: [
    Button,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
      <ng-container kuiDialog [(open)]="open">
        <button kuiButton kuiDialogTrigger variant="outline">
          Open clarification
        </button>
        <div kuiDialogContent>
          <form
            kuiQuestionnaire
            defaultItem="scope"
            [items]="items"
            (submit)="handleSubmit($event)"
          >
            <fieldset kuiQuestionnaireItem name="scope" required>
              <div kuiDialogHeader>
                <div kuiQuestionnaireProgress></div>
                <h2 kuiDialogTitle kuiQuestionnaireTitle>
                  Which files are in scope?
                </h2>
                <p kuiDialogDescription kuiQuestionnaireDescription>
                  Choose how broadly the agent can update the workspace.
                </p>
              </div>
              <div kuiQuestionnaireChoices>
                <label kuiQuestionnaireChoice value="component"
                  >Component only</label
                >
                <label kuiQuestionnaireChoice value="feature">
                  Complete feature directory
                </label>
                <label kuiQuestionnaireChoice value="workspace">
                  Any related workspace file
                </label>
              </div>
              <p kuiQuestionnaireError></p>
            </fieldset>

            <fieldset kuiQuestionnaireItem name="tests" required>
              <div kuiDialogHeader>
                <div kuiQuestionnaireProgress></div>
                <h2 kuiDialogTitle kuiQuestionnaireTitle>
                  How much verification is needed?
                </h2>
                <p kuiDialogDescription kuiQuestionnaireDescription>
                  Choose the checks the agent should run before handoff.
                </p>
              </div>
              <div kuiQuestionnaireChoices>
                <label kuiQuestionnaireChoice value="targeted"
                  >Targeted tests</label
                >
                <label kuiQuestionnaireChoice value="package"
                  >Package tests</label
                >
                <label kuiQuestionnaireChoice value="full">
                  Full workspace verification
                </label>
              </div>
              <p kuiQuestionnaireError></p>
            </fieldset>

            <div kuiDialogFooter>
              <button kuiButton kuiDialogClose type="button" variant="outline">
                Cancel
              </button>
              <div kuiQuestionnaireActions>
                <button kuiQuestionnairePrevious></button>
                <button kuiQuestionnaireNext>Next</button>
                <button kuiQuestionnaireSubmit>Send answer</button>
              </div>
            </div>
          </form>
        </div>
      </ng-container>
    </div>
  `,
})
export default class QuestionnaireDialog {
  protected readonly items = items
  protected readonly page = page
  protected readonly open = signal(false)

  protected handleSubmit(event: SubmitEvent) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget as HTMLFormElement)

    this.open.set(false)
    toast("Clarification sent", {
      description: `Scope: ${formData.get("scope") ?? "None"} · Verification: ${formData.get("tests") ?? "None"}`,
    })
  }
}
