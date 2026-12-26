/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on Ark UI (Solid 1): a dialog's close button is named "Close", the provider's
 * `dialog.close` inside one, and its `closeLabel` when it is given one; and the message scroller's
 * viewport, which Kirana Primitives' core names "Messages", is named so too.
 */
import type { JSX } from "solid-js"
import { describe, expect, it } from "vite-plus/test"

import * as arkDialog from "@workspace/registry/bases/solid-ark/ui/dialog.tsx"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "@workspace/registry/bases/solid-ark/ui/message-scroller.tsx"
import { LabelsProvider } from "@workspace/registry/lib/solid/labels-provider.tsx"

import { mountView, settle } from "./page"

const DIALOGS = { ark: arkDialog }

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

/** A conversation of one message, its viewport given `label` as its own name. */
function scroller(label?: string) {
  return (
    <MessageScroller>
      <MessageScrollerViewport
        {...(label === undefined ? {} : { "aria-label": label })}
      >
        <MessageScrollerContent>
          <MessageScrollerItem messageId="1">Hello</MessageScrollerItem>
        </MessageScrollerContent>
      </MessageScrollerViewport>
    </MessageScroller>
  )
}

/** Each viewport's role and name, in order. */
function viewports() {
  return [
    ...document.querySelectorAll('[data-slot="message-scroller-viewport"]'),
  ].map((viewport) => [
    viewport.getAttribute("role"),
    viewport.getAttribute("aria-label"),
  ])
}

describe("ark's message scroller", () => {
  it("names its viewport in English without a provider", async () => {
    const { errors } = await mountView(() => scroller())
    expect(viewports()).toEqual([["region", "Messages"]])
    expect(errors).toEqual([])
  })

  it("names it from the provider, and from its own aria-label over that", async () => {
    const { errors } = await mountView(() => (
      <LabelsProvider labels={{ messageScroller: { label: "Nachrichten" } }}>
        {scroller()}
        {scroller("Unterhaltung")}
      </LabelsProvider>
    ))
    expect(viewports()).toEqual([
      ["region", "Nachrichten"],
      ["region", "Unterhaltung"],
    ])
    expect(errors).toEqual([])
  })
})
