/**
 * The labels provider translates the words a component writes itself, and a part's own input wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one (`kuiLabelsProvider` in a template, `provideLabels` in a component's `providers`), and
 * its `closeLabel` when it is given one. The content draws itself in the body, and still reads the
 * provider around the place it is written.
 */
import { describe, expect, it } from "vite-plus/test"

import { mountComponent } from "./page"

/** Each base's dialogs (`labels/template.ts`, with its own parts). */
const DIALOGS = {
  ng: () => import("./labels/ng"),
  uisdk: () => import("./labels/uisdk"),
  kirana: () => import("./labels/kirana"),
}

type Base = keyof typeof DIALOGS

/** `base`'s dialog of that kind open on the page. */
async function draw(
  base: Base,
  kind: "plain" | "provided" | "own" | "nested" | "providers"
) {
  const { default: dialogs } = await DIALOGS[base]()
  const { errors } = await mountComponent(dialogs[kind])
  expect(errors).toEqual([])
}

/** The open dialog's close button's name: its hidden text, which its icon adds nothing to. */
function closeName() {
  const buttons = document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"] [data-slot="dialog-close"]'
  )
  expect(buttons).toHaveLength(1)
  return buttons[0]?.textContent?.trim()
}

describe.each(Object.keys(DIALOGS) as Base[])("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    await draw(base, "plain")
    await expect.poll(closeName).toBe("Close")
  })

  it("names it from the provider", async () => {
    await draw(base, "provided")
    await expect.poll(closeName).toBe("Fermer")
  })

  it("names it from its own input over the provider's", async () => {
    await draw(base, "own")
    await expect.poll(closeName).toBe("Schließen")
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    await draw(base, "nested")
    await expect.poll(closeName).toBe("Fermer")
  })

  it("names it from provideLabels in a component's providers", async () => {
    await draw(base, "providers")
    await expect.poll(closeName).toBe("Zamknij")
  })
})
