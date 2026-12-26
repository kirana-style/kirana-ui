/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one, and its `closeLabel` when it is given one.
 */
import { defineComponent, h } from "vue"
import type { Component, VNodeChild } from "vue"
import { describe, expect, it } from "vite-plus/test"

import * as arkDialog from "@workspace/registry/bases/vue-ark/ui/dialog/index.ts"
import * as kiranaDialog from "@workspace/registry/bases/vue-kirana/ui/dialog/index.ts"
import * as rekaDialog from "@workspace/registry/bases/vue-reka/ui/dialog/index.ts"
import * as uisdkDialog from "@workspace/registry/bases/vue-uisdk/ui/dialog/index.ts"
import { Toaster as KiranaToaster } from "@workspace/registry/bases/vue-kirana/ui/toast/index.ts"
import { LabelsProvider } from "@workspace/registry/lib/vue/labels-provider.ts"
import type { LabelOverrides } from "@workspace/registry/lib/vue/labels-provider.ts"

import { mountComponent, settle } from "./page"
import Host from "./Host.vue"

const DIALOGS = {
  ark: arkDialog,
  reka: rekaDialog,
  uisdk: uisdkDialog,
  kirana: kiranaDialog,
}

type Base = keyof typeof DIALOGS

/** A dialog open on `base`, its content given `closeLabel`. */
function openDialog(base: Base, closeLabel?: string): VNodeChild {
  const { Dialog, DialogContent, DialogTitle } = DIALOGS[base]
  const own = closeLabel === undefined ? {} : { closeLabel }
  return h(Dialog, { open: true }, () =>
    h(DialogContent, own, () => h(DialogTitle, null, () => "Settings"))
  )
}

/** `children` inside a provider of `labels`. */
const provided = (labels: LabelOverrides, children: () => VNodeChild) =>
  h(LabelsProvider, { labels }, children)

/** `render` on the page as `base`'s preview holds an item, unmounted when the test ends. */
async function draw(base: Base, render: () => VNodeChild) {
  const item: Component = defineComponent({ setup: () => render })
  await mountComponent(Host, { base, item })
  await settle()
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

describe.each(Object.keys(DIALOGS) as Base[])("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    await draw(base, () => openDialog(base))
    await expect.poll(closeName).toBe("Close")
  })

  it("names it from the provider", async () => {
    await draw(base, () =>
      provided({ dialog: { close: "Fermer" } }, () => openDialog(base))
    )
    await expect.poll(closeName).toBe("Fermer")
  })

  it("names it from its own prop over the provider's", async () => {
    await draw(base, () =>
      provided({ dialog: { close: "Fermer" } }, () =>
        openDialog(base, "Schließen")
      )
    )
    await expect.poll(closeName).toBe("Schließen")
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    await draw(base, () =>
      provided({ dialog: { close: "Fermer" } }, () =>
        provided({ sheet: { close: "Zamknij" } }, () => openDialog(base))
      )
    )
    await expect.poll(closeName).toBe("Fermer")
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
    await draw("kirana", () => h(KiranaToaster))
    expect(regionName()).toBe("Notifications")
  })

  it("names it from the provider", async () => {
    await draw("kirana", () =>
      provided({ toast: { label: "Benachrichtigungen" } }, () =>
        h(KiranaToaster)
      )
    )
    expect(regionName()).toBe("Benachrichtigungen")
  })

  it("names it from its own label over the provider's", async () => {
    await draw("kirana", () =>
      provided({ toast: { label: "Benachrichtigungen" } }, () =>
        h(KiranaToaster, { label: "Notifications du site" })
      )
    )
    expect(regionName()).toBe("Notifications du site")
  })
})
