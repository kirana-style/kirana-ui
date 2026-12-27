/**
 * An open dialog, as each base's components draw it (`ng.ts`, `uisdk.ts`, `kirana.ts`), whose
 * selectors are the same on every base: alone, inside a labels provider, given its own
 * `closeLabel` there, and inside a provider that names only the sheet's, inside one that names the
 * dialog's. Then an open command dialog and a questionnaire, alone and inside a provider, and both
 * given their own words there.
 */
import type { LabelOverrides } from "@workspace/registry/lib/angular/labels-provider"

const OPEN = `<ng-container kuiDialog [defaultOpen]="true">`

const DIALOG = `
  ${OPEN}
    <div kuiDialogContent><h2 kuiDialogTitle>Settings</h2></div>
  </ng-container>
`

const OWN = `
  ${OPEN}
    <div kuiDialogContent closeLabel="Schließen">
      <h2 kuiDialogTitle>Settings</h2>
    </div>
  </ng-container>
`

const FRENCH = `<ng-container kuiLabelsProvider [labels]="{ dialog: { close: 'Fermer' } }">`

export const PLAIN = DIALOG

export const PROVIDED = `${FRENCH}${DIALOG}</ng-container>`

export const OWN_LABEL = `${FRENCH}${OWN}</ng-container>`

export const NESTED = `
  ${FRENCH}
    <ng-container kuiLabelsProvider [labels]="{ sheet: { close: 'Zamknij' } }">
      ${DIALOG}
    </ng-container>
  </ng-container>
`

// Each template is a constant, which Angular's compiler reads where it compiles the components.

const COMMAND_PARTS = `
  <div kuiCommandInput placeholder="Type a command"></div>
  <div kuiCommandList>
    <div kuiCommandItem value="calendar">Calendar</div>
  </div>
`

/** An open command dialog. */
const COMMAND = `
  <kui-command-dialog [open]="true">${COMMAND_PARTS}</kui-command-dialog>
`

/** An open command dialog given its own title and description, and its list its own name. */
const COMMAND_OWN = `
  <kui-command-dialog
    [open]="true"
    title="Befehle"
    description="Suchen Sie einen Befehl"
  >
    <div kuiCommandInput placeholder="Type a command"></div>
    <div kuiCommandList aria-label="Vorschläge">
      <div kuiCommandItem value="calendar">Calendar</div>
    </div>
  </kui-command-dialog>
`

const QUESTIONNAIRE_ITEMS = `
    <fieldset kuiQuestionnaireItem name="runtime" required>
      <legend kuiQuestionnaireTitle>runtime</legend>
      <div kuiQuestionnaireChoices>
        <label kuiQuestionnaireChoice value="yes">Yes</label>
      </div>
      <p kuiQuestionnaireError></p>
    </fieldset>
    <fieldset kuiQuestionnaireItem name="notes">
      <legend kuiQuestionnaireTitle>notes</legend>
      <div kuiQuestionnaireChoices>
        <label kuiQuestionnaireChoice value="yes">Yes</label>
      </div>
      <p kuiQuestionnaireError></p>
    </fieldset>
`

/** A questionnaire of a required item and an optional one, each with its error, and its progress. */
const QUESTIONNAIRE = `
  <form kuiQuestionnaire [items]="items">
    <div kuiQuestionnaireProgress></div>
    ${QUESTIONNAIRE_ITEMS}
  </form>
`

/** The questionnaire, its progress given its own name and value. */
const QUESTIONNAIRE_OWN = `
  <form kuiQuestionnaire [items]="items">
    <div
      kuiQuestionnaireProgress
      aria-label="Fortschritt"
      aria-valuetext="Frage 1 von 2"
    ></div>
    ${QUESTIONNAIRE_ITEMS}
  </form>
`

const WORDS_FRENCH = `<ng-container kuiLabelsProvider [labels]="french">`

export const WORDS = `${COMMAND}${QUESTIONNAIRE}`

export const WORDS_PROVIDED = `${WORDS_FRENCH}${COMMAND}${QUESTIONNAIRE}</ng-container>`

export const WORDS_OWN = `${WORDS_FRENCH}${COMMAND_OWN}${QUESTIONNAIRE_OWN}</ng-container>`

/** What the command and questionnaire templates read. */
export class WordsFields {
  readonly items = [{ name: "runtime", required: true }, { name: "notes" }]
  readonly french: LabelOverrides = {
    command: {
      title: "Palette de commandes",
      description: "Cherchez une commande à lancer…",
      list: "Suggestions de commandes",
    },
    questionnaire: {
      progressLabel: "Avancement",
      progress: (current, total) => `Question ${current} sur ${total}`,
      requiredError: "Choisissez une réponse.",
      optionalError: "Choisissez une réponse ou passez.",
    },
  }
}
