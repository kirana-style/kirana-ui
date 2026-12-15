/**
 * A part that opens or closes a popup never submits the form it sits in, on every base, on a plain
 * `<button>` (which submits its form unless its `type` says otherwise) and on the registry's Button.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { pressTriggers, triggers } from "@workspace/vite-config/browser-page"

import { mountComponent, settle } from "./page"

/** Each base's form (`triggers-in-form/form.ts`, with its own parts). */
const FORMS = {
  ng: () => import("./triggers-in-form/ng"),
  uisdk: () => import("./triggers-in-form/uisdk"),
  kirana: () => import("./triggers-in-form/kirana"),
}

/** `base`'s form on the page. */
async function mountForm(base: keyof typeof FORMS) {
  const { default: form } = await FORMS[base]()
  return mountComponent(form)
}

describe.each(Object.keys(FORMS) as (keyof typeof FORMS)[])("%s", (base) => {
  it("no trigger submits the form it sits in", async () => {
    const { container, errors } = await mountForm(base)
    // Every trigger of the form: eight kinds, each on a plain button and on a Button.
    expect(triggers(container).length).toBe(16)
    await pressTriggers(container, {
      page,
      userEvent,
      settle,
      check: (label) => expect(errors, label).toEqual([]),
    })
  })

  it.each(["Dialog", "Alert dialog", "Sheet", "Drawer"])(
    "%s: its close button submits nothing",
    async (name) => {
      const { errors } = await mountForm(base)
      await page.getByRole("button", { name, exact: true }).click()
      const close = page.getByRole("button", {
        name: `Leave the ${name.toLowerCase()}`,
      })
      await close.click()
      await expect.element(close).not.toBeInTheDocument()
      expect(errors).toEqual([])
    }
  )
})
