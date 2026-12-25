/**
 * An open dialog, as each base's components draw it (`ng.ts`, `uisdk.ts`, `kirana.ts`), whose
 * selectors are the same on every base: alone, inside a labels provider, given its own
 * `closeLabel` there, and inside a provider that names only the sheet's, inside one that names the
 * dialog's.
 */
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
