/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one, and its `closeLabel` when it is given one.
 */
import type { ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { describe, expect, it, onTestFinished } from "vite-plus/test"

import * as ariaDialog from "@workspace/registry/bases/react-aria/ui/dialog"
import * as baseDialog from "@workspace/registry/bases/react-base/ui/dialog"
import * as kiranaDialog from "@workspace/registry/bases/react-kirana/ui/dialog"
import * as uisdkDialog from "@workspace/registry/bases/react-uisdk/ui/dialog"
import { Toaster as KiranaToaster } from "@workspace/registry/bases/react-kirana/ui/toast"
import { LabelsProvider } from "@workspace/registry/lib/labels-provider"

import { act, settle } from "./page"

const DIALOGS = {
  base: baseDialog,
  uisdk: uisdkDialog,
  kirana: kiranaDialog,
}

type Base = keyof typeof DIALOGS | "aria"

/** A dialog open on `base`, the part holding its close button given `closeLabel`. */
function openDialog(base: Base, closeLabel?: string) {
  const own = closeLabel === undefined ? {} : { closeLabel }
  if (base === "aria") {
    const { Dialog, DialogTitle } = ariaDialog
    return (
      <Dialog isOpen {...own}>
        <DialogTitle>Settings</DialogTitle>
      </Dialog>
    )
  }
  const { Dialog, DialogContent, DialogTitle } = DIALOGS[base]
  return (
    <Dialog open>
      <DialogContent {...own}>
        <DialogTitle>Settings</DialogTitle>
      </DialogContent>
    </Dialog>
  )
}

/** `element` on the page, unmounted when the test ends. */
async function draw(element: ReactElement) {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => root.render(element))
  await settle()
  onTestFinished(async () => {
    await act(async () => root.unmount())
    container.remove()
  })
}

/**
 * The open dialog's close button's name: its hidden text, which its icon adds nothing to. It is the
 * dialog's one button without an `aria-label`: React Aria's modal adds a hidden one of its own,
 * named "Dismiss".
 */
function closeName() {
  const buttons = document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"] button:not([aria-label])'
  )
  expect(buttons).toHaveLength(1)
  return buttons[0]?.textContent?.trim()
}

describe.each(["base", "aria", "uisdk", "kirana"] as const)("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    await draw(openDialog(base))
    expect(closeName()).toBe("Close")
  })

  it("names it from the provider", async () => {
    await draw(
      <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
        {openDialog(base)}
      </LabelsProvider>
    )
    expect(closeName()).toBe("Fermer")
  })

  it("names it from its own prop over the provider's", async () => {
    await draw(
      <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
        {openDialog(base, "Schließen")}
      </LabelsProvider>
    )
    expect(closeName()).toBe("Schließen")
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    await draw(
      <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
        <LabelsProvider labels={{ sheet: { close: "Zamknij" } }}>
          {openDialog(base)}
        </LabelsProvider>
      </LabelsProvider>
    )
    expect(closeName()).toBe("Fermer")
  })
})

/** The toasts' region's name, which Kirana Primitives' toaster gives its viewport. */
function regionName() {
  const viewport = document.querySelector('[data-slot="toast-viewport"]')
  expect(viewport).not.toBeNull()
  return viewport?.getAttribute("aria-label")
}

describe("kirana's toaster", () => {
  it("names the toasts' region in English without a provider", async () => {
    await draw(<KiranaToaster />)
    expect(regionName()).toBe("Notifications")
  })

  it("names it from the provider", async () => {
    await draw(
      <LabelsProvider labels={{ toast: { label: "Benachrichtigungen" } }}>
        <KiranaToaster />
      </LabelsProvider>
    )
    expect(regionName()).toBe("Benachrichtigungen")
  })

  it("names it from its own label over the provider's", async () => {
    await draw(
      <LabelsProvider labels={{ toast: { label: "Benachrichtigungen" } }}>
        <KiranaToaster label="Notifications du site" />
      </LabelsProvider>
    )
    expect(regionName()).toBe("Notifications du site")
  })
})
