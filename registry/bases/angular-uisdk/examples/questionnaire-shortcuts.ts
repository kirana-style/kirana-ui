import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { toast } from "ngx-sonner"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import type { QuestionnaireShortcutMode } from "../ui/questionnaire"
import { NativeSelect, NativeSelectOption } from "../ui/native-select"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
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
  absoluteEnd0Top0: css({
    position: "absolute",
    insetInlineEnd: "0",
    top: "0",
  }),
  mtAuto: css({ marginTop: "auto" }),
}

const items = [
  {
    choices: [{ value: "inspect" }, { value: "tests" }, { value: "patch" }],
    name: "action",
    required: true,
  },
] as const

@Component({
  selector: "questionnaire-shortcuts",
  imports: [
    NativeSelect,
    NativeSelectOption,
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireSubmit,
    QuestionnaireTitle,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.relativeMxAutoFlexHFullW">
        <div
          kuiNativeSelect
          aria-label="Shortcut style"
          [sx]="styles.absoluteEnd0Top0"
          [value]="shortcuts() ?? 'none'"
          (valueChange)="setShortcuts($event)"
        >
          <option kuiNativeSelectOption value="none">No shortcuts</option>
          <option kuiNativeSelectOption value="letters">Letters</option>
          <option kuiNativeSelectOption value="numbers">Numbers</option>
        </div>

        <form
          kuiQuestionnaire
          [sx]="styles.mtAuto"
          [items]="items"
          [shortcuts]="shortcuts()"
          (submit)="handleSubmit($event)"
        >
          <fieldset kuiQuestionnaireItem name="action" required>
            <legend kuiQuestionnaireTitle>
              What should the agent do next?
            </legend>
            <p kuiQuestionnaireDescription>
              Use the displayed shortcut or navigate with the keyboard.
            </p>
            <div kuiQuestionnaireChoices>
              <label kuiQuestionnaireChoice value="inspect">
                Inspect the implementation
              </label>
              <label kuiQuestionnaireChoice value="tests">
                Run the relevant tests
              </label>
              <label kuiQuestionnaireChoice value="patch"
                >Prepare the patch</label
              >
            </div>
            <p kuiQuestionnaireError></p>
          </fieldset>

          <div kuiQuestionnaireActions>
            <button kuiQuestionnaireSubmit>Confirm action</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export default class QuestionnaireShortcuts {
  protected readonly styles = styles
  protected readonly items = items
  protected readonly page = page
  protected readonly shortcuts = signal<QuestionnaireShortcutMode | undefined>(
    "letters"
  )

  protected setShortcuts(value: string) {
    this.shortcuts.set(
      value === "letters" || value === "numbers" ? value : undefined
    )
  }

  protected handleSubmit(event: SubmitEvent) {
    event.preventDefault()

    const action = new FormData(event.currentTarget as HTMLFormElement).get(
      "action"
    )

    toast("Next action selected", {
      description: `Action: ${action ?? "None"} · Shortcuts: ${this.shortcuts() ?? "none"}`,
    })
  }
}
