/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on ui-sdk and on Kirana Primitives (Solid 2): a dialog's close button is named "Close",
 * the provider's `dialog.close` inside one, and its `closeLabel` when it is given one.
 */
import type { JSX } from "@solidjs/web"
import { describe, expect, it } from "vite-plus/test"

import * as kiranaDialog from "@workspace/registry/bases/solid-kirana/ui/dialog.tsx"
import * as uisdkDialog from "@workspace/registry/bases/solid-uisdk/ui/dialog.tsx"
import { LabelsProvider } from "@workspace/registry/lib/solid2/labels-provider.tsx"

import { mountView, settle } from "./page"

const DIALOGS = { uisdk: uisdkDialog, kirana: kiranaDialog }

/** A dialog open on `base`, its content given `closeLabel`. */
function openDialog(base: keyof typeof DIALOGS, closeLabel?: string) {
  const { Dialog, DialogContent, DialogTitle } = DIALOGS[base]
  const own = closeLabel === undefined ? {} : { closeLabel }
  return (
    <Dialog open>
      <DialogContent {...own}>
        <DialogTitle>Settings</DialogTitle>
      </DialogContent>
    </Dialog>
  )
}

/** `view` on the page, once the open dialog is drawn in its portal. */
async function draw(view: () => JSX.Element) {
  const mounted = await mountView(view)
  await expect
    .poll(() => document.querySelector('[data-slot="dialog-content"]'))
    .not.toBeNull()
  await settle()
  return mounted
}

/**
 * The open dialog's close button's name: its hidden text, which its icon adds nothing to. It is the
 * dialog's one button without an `aria-label`.
 */
function closeName() {
  const buttons = document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"] button:not([aria-label])'
  )
  expect(buttons).toHaveLength(1)
  return buttons[0]?.textContent?.trim()
}

describe.each(Object.keys(DIALOGS) as (keyof typeof DIALOGS)[])(
  "%s",
  (base) => {
    it("names the close button in English without a provider", async () => {
      const { errors } = await draw(() => openDialog(base))
      expect(closeName()).toBe("Close")
      expect(errors).toEqual([])
    })

    it("names it from the provider", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
          {openDialog(base)}
        </LabelsProvider>
      ))
      expect(closeName()).toBe("Fermer")
      expect(errors).toEqual([])
    })

    it("names it from its own prop over the provider's", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
          {openDialog(base, "Schließen")}
        </LabelsProvider>
      ))
      expect(closeName()).toBe("Schließen")
      expect(errors).toEqual([])
    })

    it("keeps an outer provider's strings an inner one does not name", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
          <LabelsProvider labels={{ sheet: { close: "Zamknij" } }}>
            {openDialog(base)}
          </LabelsProvider>
        </LabelsProvider>
      ))
      expect(closeName()).toBe("Fermer")
      expect(errors).toEqual([])
    })
  }
)
